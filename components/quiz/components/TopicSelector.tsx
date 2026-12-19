import Icon from "@/components/Icons";
import { DIFFICULTIES, DIFFICULTY_LABELS } from "../config/quizConfig";
import type { QuizTopic, TopicId } from "../types";

interface Props {
  topics: readonly QuizTopic[];
  selectedIds: readonly TopicId[];
  onToggle: (id: TopicId) => void;
  onSelectAll: () => void;
  onClear: () => void;
}

export default function TopicSelector({
  topics,
  selectedIds,
  onToggle,
  onSelectAll,
  onClear,
}: Props) {
  const allSelected = selectedIds.length === topics.length;

  return (
    <div>
      <div className="nc-quiz-section-head">
        <div>
          <h2 className="nc-quiz-title">Select topics</h2>
          <p className="nc-quiz-hint">
            Pick one topic, or combine several into a single quiz.
          </p>
        </div>
        <div className="nc-quiz-inline-actions">
          <button
            type="button"
            className="nc-quiz-link-btn"
            onClick={onSelectAll}
            disabled={allSelected}
          >
            Select all
          </button>
          <button
            type="button"
            className="nc-quiz-link-btn"
            onClick={onClear}
            disabled={selectedIds.length === 0}
          >
            Clear
          </button>
        </div>
      </div>

      <div className="nc-quiz-topics">
        {topics.map((topic) => {
          const checked = selectedIds.includes(topic.id);
          const breakdown = DIFFICULTIES.map((difficulty) => {
            const count = topic.questions.filter(
              (q) => q.difficulty === difficulty,
            ).length;
            return `${count} ${DIFFICULTY_LABELS[difficulty].toLowerCase()}`;
          }).join(", ");

          return (
            <label
              key={topic.id}
              className={`nc-quiz-choice${checked ? " is-selected" : ""}`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggle(topic.id)}
              />
              <span className="nc-accent-soft nc-quiz-choice-icon">
                <Icon name={topic.icon} className="h-5 w-5" />
              </span>
              <span className="nc-quiz-choice-body">
                <span className="nc-quiz-choice-name">{topic.name}</span>
                <span className="nc-quiz-hint">{topic.description}</span>
                <span className="nc-quiz-choice-meta">
                  {topic.questions.length} questions: {breakdown}
                </span>
              </span>
              <span className="nc-quiz-check" aria-hidden="true">
                {checked ? "✓" : ""}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
