import { QUIZ_TOPICS, ALL_TOPIC_IDS } from "../data";
import type {
  DifficultyFilter,
  QuizConfig,
  QuizQuestion,
  TopicId,
} from "../types";

/** "Random mix" always draws from every topic and level. */
function resolveScope(config: QuizConfig): {
  topicIds: readonly TopicId[];
  difficulty: DifficultyFilter;
} {
  return config.mode === "random"
    ? { topicIds: ALL_TOPIC_IDS, difficulty: "all" }
    : { topicIds: config.topicIds, difficulty: config.difficulty };
}

/**
 * Every question that matches the scope, each exactly once.
 * The Set guards against a question ever entering the pool twice.
 */
export function getPool(
  topicIds: readonly TopicId[],
  difficulty: DifficultyFilter,
): QuizQuestion[] {
  const wanted = new Set<TopicId>(topicIds);
  const seen = new Set<string>();
  const pool: QuizQuestion[] = [];

  for (const topic of QUIZ_TOPICS) {
    if (!wanted.has(topic.id)) continue;
    for (const question of topic.questions) {
      if (difficulty !== "all" && question.difficulty !== difficulty) continue;
      if (seen.has(question.id)) continue;
      seen.add(question.id);
      pool.push(question);
    }
  }
  return pool;
}

/** How many questions the current configuration can offer. */
export function countAvailable(config: QuizConfig): number {
  const { topicIds, difficulty } = resolveScope(config);
  return getPool(topicIds, difficulty).length;
}

/** The requested size, automatically limited to what is available. */
export function effectiveCount(config: QuizConfig): number {
  return Math.max(0, Math.min(config.questionCount, countAvailable(config)));
}

/** Fisher-Yates shuffle. Returns a new array. Call from event handlers only. */
export function shuffled<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Builds the question list for one quiz session.
 *
 * - Selection is random and without replacement, so no question repeats.
 * - The size is limited to the pool; nothing is repeated to fill the count.
 * - With shuffle off, the chosen questions keep the bank's order.
 *
 * Uses Math.random, so it must be called from an event handler (never
 * during render).
 */
export function buildQuiz(config: QuizConfig): QuizQuestion[] {
  const { topicIds, difficulty } = resolveScope(config);
  const pool = getPool(topicIds, difficulty);
  const size = Math.max(0, Math.min(config.questionCount, pool.length));

  const picked = shuffled(pool).slice(0, size);
  if (config.shuffle) return picked;

  const order = new Map(pool.map((q, index) => [q.id, index]));
  return picked.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
}
