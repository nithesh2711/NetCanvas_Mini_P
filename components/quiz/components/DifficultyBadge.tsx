import { DIFFICULTY_LABELS } from "../config/quizConfig";
import type { Difficulty } from "../types";

export default function DifficultyBadge({
  difficulty,
}: {
  difficulty: Difficulty;
}) {
  return (
    <span className={`nc-quiz-badge nc-quiz-badge--${difficulty}`}>
      {DIFFICULTY_LABELS[difficulty]}
    </span>
  );
}
