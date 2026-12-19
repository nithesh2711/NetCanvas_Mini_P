import { OPTION_LETTERS } from "../config/quizConfig";
import type { QuizQuestion, RawQuestion, TopicId } from "../types";

/**
 * Converts the hand-written entries of a topic file into engine questions.
 *
 * Ids are generated from the topic and position (e.g. "osi-model-07"), so
 * they are unique as long as each topic file keeps its entries in one array.
 * Add new questions by appending to that array and keeping the
 * 8 easy / 9 medium / 8 hard split (the dev-time validator warns if not).
 */
export function createQuestions(
  topicId: TopicId,
  raw: readonly RawQuestion[],
): QuizQuestion[] {
  return raw.map((item, index) => ({
    id: `${topicId}-${String(index + 1).padStart(2, "0")}`,
    topicId,
    difficulty: item.difficulty,
    question: item.question,
    options: item.options,
    correctIndex: OPTION_LETTERS.indexOf(item.answer),
    explanation: item.explanation,
  }));
}
