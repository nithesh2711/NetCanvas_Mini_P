import type { QuizQuestion, QuizTopic, TopicId } from "../types";
import { validateQuestionBank } from "../utils/validateBank";
import { networkTopologiesTopic } from "./networkTopologies";
import { osiModelTopic } from "./osiModel";
import { packetSimulatorTopic } from "./packetSimulator";
import { routingAlgorithmsTopic } from "./routingAlgorithms";

/**
 * Register new topics here. Display order follows this array.
 * (Add the new id to the TopicId union in ../types.ts as well.)
 */
export const QUIZ_TOPICS: readonly QuizTopic[] = [
  packetSimulatorTopic,
  routingAlgorithmsTopic,
  networkTopologiesTopic,
  osiModelTopic,
];

export const ALL_TOPIC_IDS: readonly TopicId[] = QUIZ_TOPICS.map((t) => t.id);

export const ALL_QUESTIONS: readonly QuizQuestion[] = QUIZ_TOPICS.flatMap(
  (t) => t.questions,
);

export function getTopic(id: TopicId): QuizTopic | undefined {
  return QUIZ_TOPICS.find((topic) => topic.id === id);
}

if (process.env.NODE_ENV !== "production") {
  const problems = validateQuestionBank(QUIZ_TOPICS);
  if (problems.length > 0) {
    console.warn(
      `[NetCanvas quiz] Question bank problems:\n- ${problems.join("\n- ")}`,
    );
  }
}
