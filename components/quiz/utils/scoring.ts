import {
  DIFFICULTIES,
  DIFFICULTY_LABELS,
  getPerformanceBand,
} from "../config/quizConfig";
import { QUIZ_TOPICS, getTopic } from "../data";
import type {
  AnswerMap,
  BreakdownRow,
  QuizQuestion,
  QuizResult,
  ReviewItem,
} from "../types";

function toPercentage(correct: number, total: number): number {
  return total === 0 ? 0 : Math.round((correct / total) * 100);
}

function buildRow(
  key: string,
  label: string,
  items: readonly ReviewItem[],
): BreakdownRow {
  const correct = items.filter((item) => item.isCorrect).length;
  return {
    key,
    label,
    total: items.length,
    correct,
    percentage: toPercentage(correct, items.length),
  };
}

/** One point per correct answer; unanswered and wrong answers score zero. */
export function evaluate(
  questions: readonly QuizQuestion[],
  answers: AnswerMap,
): QuizResult {
  const items: ReviewItem[] = questions.map((question, index) => {
    const selectedIndex = question.id in answers ? answers[question.id] : null;
    return {
      number: index + 1,
      question,
      topicName: getTopic(question.topicId)?.name ?? question.topicId,
      selectedIndex,
      isCorrect: selectedIndex === question.correctIndex,
    };
  });

  const total = items.length;
  const correct = items.filter((item) => item.isCorrect).length;
  const unanswered = items.filter((item) => item.selectedIndex === null).length;
  const percentage = toPercentage(correct, total);

  const byTopic = QUIZ_TOPICS.map((topic) =>
    buildRow(
      topic.id,
      topic.name,
      items.filter((item) => item.question.topicId === topic.id),
    ),
  ).filter((row) => row.total > 0);

  const byDifficulty = DIFFICULTIES.map((difficulty) =>
    buildRow(
      difficulty,
      DIFFICULTY_LABELS[difficulty],
      items.filter((item) => item.question.difficulty === difficulty),
    ),
  ).filter((row) => row.total > 0);

  return {
    total,
    correct,
    incorrect: total - correct - unanswered,
    unanswered,
    percentage,
    band: getPerformanceBand(percentage),
    byTopic,
    byDifficulty,
    items,
  };
}
