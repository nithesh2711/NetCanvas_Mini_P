import type {
  Difficulty,
  DifficultyFilter,
  OptionLetter,
  PerformanceBand,
  QuizConfig,
  TopicId,
} from "../types";

export const OPTION_LETTERS: readonly OptionLetter[] = ["A", "B", "C", "D"];

/** Every topic must contain exactly this many questions... */
export const QUESTIONS_PER_TOPIC = 25;

/** ...split like this. Used by the dev-time bank validation. */
export const DIFFICULTY_DISTRIBUTION: Readonly<Record<Difficulty, number>> = {
  easy: 8,
  medium: 9,
  hard: 8,
};

export const DIFFICULTIES: readonly Difficulty[] = ["easy", "medium", "hard"];

export const DIFFICULTY_LABELS: Readonly<Record<DifficultyFilter, string>> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
  all: "All levels",
};

export const DIFFICULTY_FILTER_OPTIONS: readonly {
  value: DifficultyFilter;
  label: string;
}[] = [
  { value: "easy", label: DIFFICULTY_LABELS.easy },
  { value: "medium", label: DIFFICULTY_LABELS.medium },
  { value: "hard", label: DIFFICULTY_LABELS.hard },
  { value: "all", label: DIFFICULTY_LABELS.all },
];

/** Quick-pick sizes shown under the question count field. */
export const COUNT_PRESETS: readonly number[] = [5, 10, 15, 20];
export const DEFAULT_QUESTION_COUNT = 10;
export const MAX_QUESTION_COUNT = 999;

/** Highest `min` first. The first band the score reaches is used. */
export const PERFORMANCE_BANDS: readonly PerformanceBand[] = [
  {
    min: 90,
    label: "Excellent",
    tone: "success",
    message: "Outstanding work. You have a strong grasp of these topics.",
  },
  {
    min: 75,
    label: "Good",
    tone: "good",
    message:
      "Solid result. A little more practice on the questions you missed will lock it in.",
  },
  {
    min: 50,
    label: "Developing",
    tone: "warning",
    message:
      "You are getting there. Read the explanations below, then try again.",
  },
  {
    min: 0,
    label: "Needs practice",
    tone: "danger",
    message:
      "Work through the explanations below and revisit the labs for these topics before retrying.",
  },
];

export function getPerformanceBand(percentage: number): PerformanceBand {
  return (
    PERFORMANCE_BANDS.find((band) => percentage >= band.min) ??
    PERFORMANCE_BANDS[PERFORMANCE_BANDS.length - 1]
  );
}

export function createDefaultConfig(allTopicIds: readonly TopicId[]): QuizConfig {
  return {
    mode: "custom",
    topicIds: [...allTopicIds],
    difficulty: "all",
    questionCount: DEFAULT_QUESTION_COUNT,
    shuffle: true,
  };
}
