import type { IconName } from "@/lib/modules";

/* ── Core vocabulary ── */

export type Difficulty = "easy" | "medium" | "hard";
export type DifficultyFilter = Difficulty | "all";

export type TopicId =
  | "packet-simulator"
  | "routing-algorithms"
  | "network-topologies"
  | "osi-model";

export type OptionLetter = "A" | "B" | "C" | "D";
export type OptionTuple = readonly [string, string, string, string];

/* ── Question bank ── */

/** The shape you write by hand when adding or editing questions. */
export interface RawQuestion {
  difficulty: Difficulty;
  question: string;
  options: OptionTuple;
  /** Letter of the correct option. */
  answer: OptionLetter;
  explanation: string;
}

/** The shape the quiz engine works with (ids and indices are generated). */
export interface QuizQuestion {
  id: string;
  topicId: TopicId;
  difficulty: Difficulty;
  question: string;
  options: OptionTuple;
  correctIndex: number;
  explanation: string;
}

export interface QuizTopic {
  id: TopicId;
  name: string;
  description: string;
  icon: IconName;
  /** Route of the matching NetCanvas lab, used for "review this topic" links. */
  href: string;
  questions: readonly QuizQuestion[];
}

/* ── Configuration ── */

export type QuizMode = "custom" | "random";

export interface QuizConfig {
  mode: QuizMode;
  topicIds: TopicId[];
  difficulty: DifficultyFilter;
  /** Requested size. The quiz is automatically limited to the questions available. */
  questionCount: number;
  shuffle: boolean;
}

/* ── Session ── */

/** Question id → chosen option index. A missing key means unanswered. */
export type AnswerMap = Readonly<Record<string, number>>;

export type QuestionStatus = "answered" | "skipped" | "unanswered";

/* ── Results ── */

export type PerformanceTone = "success" | "good" | "warning" | "danger";

export interface PerformanceBand {
  min: number;
  label: string;
  message: string;
  tone: PerformanceTone;
}

export interface ReviewItem {
  /** 1-based position in the quiz. */
  number: number;
  question: QuizQuestion;
  topicName: string;
  selectedIndex: number | null;
  isCorrect: boolean;
}

export interface BreakdownRow {
  key: string;
  label: string;
  total: number;
  correct: number;
  percentage: number;
}

export interface QuizResult {
  total: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  percentage: number;
  band: PerformanceBand;
  byTopic: BreakdownRow[];
  byDifficulty: BreakdownRow[];
  items: ReviewItem[];
}
