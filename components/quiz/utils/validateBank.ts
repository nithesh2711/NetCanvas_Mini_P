import {
  DIFFICULTIES,
  DIFFICULTY_DISTRIBUTION,
  QUESTIONS_PER_TOPIC,
} from "../config/quizConfig";
import type { QuizTopic } from "../types";

/**
 * Returns a list of problems found in the question bank (empty = healthy).
 * data/index.ts logs these as warnings in development so a mistake made
 * while adding questions is visible immediately.
 */
export function validateQuestionBank(topics: readonly QuizTopic[]): string[] {
  const problems: string[] = [];
  const seenIds = new Set<string>();
  const seenText = new Set<string>();

  for (const topic of topics) {
    if (topic.questions.length !== QUESTIONS_PER_TOPIC) {
      problems.push(
        `${topic.name}: expected ${QUESTIONS_PER_TOPIC} questions, found ${topic.questions.length}.`,
      );
    }

    for (const difficulty of DIFFICULTIES) {
      const found = topic.questions.filter(
        (q) => q.difficulty === difficulty,
      ).length;
      if (found !== DIFFICULTY_DISTRIBUTION[difficulty]) {
        problems.push(
          `${topic.name}: expected ${DIFFICULTY_DISTRIBUTION[difficulty]} ${difficulty} questions, found ${found}.`,
        );
      }
    }

    for (const q of topic.questions) {
      if (seenIds.has(q.id)) problems.push(`Duplicate question id: ${q.id}.`);
      seenIds.add(q.id);

      const normalised = q.question.trim().toLowerCase();
      if (seenText.has(normalised)) {
        problems.push(`Duplicate question text: ${q.id}.`);
      }
      seenText.add(normalised);

      if (q.correctIndex < 0 || q.correctIndex > 3) {
        problems.push(`${q.id}: invalid correct answer.`);
      }
      if (q.options.some((option) => option.trim() === "")) {
        problems.push(`${q.id}: has an empty option.`);
      }
      if (q.explanation.trim() === "") {
        problems.push(`${q.id}: missing explanation.`);
      }
    }
  }

  return problems;
}
