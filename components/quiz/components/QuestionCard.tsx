import { OPTION_LETTERS } from "../config/quizConfig";
import { getTopic } from "../data";
import type { QuizQuestion } from "../types";
import DifficultyBadge from "./DifficultyBadge";

interface Props {
  question: QuizQuestion;
  /** Zero-based position in the quiz. */
  index: number;
  total: number;
  selected: number | null;
  onSelect: (option: number) => void;
}

export default function QuestionCard({
  question,
  index,
  total,
  selected,
  onSelect,
}: Props) {
  const topicName = getTopic(question.topicId)?.name ?? question.topicId;

  return (
    <article className="nc-card nc-quiz-panel nc-quiz-question">
      <div className="nc-quiz-meta">
        <span className="nc-quiz-qlabel">
          Question {index + 1} of {total}
        </span>
        <span className="nc-quiz-pill">{topicName}</span>
        <DifficultyBadge difficulty={question.difficulty} />
      </div>

      <h2 className="nc-quiz-qtext">{question.question}</h2>

      <fieldset className="nc-quiz-options">
        <legend className="sr-only">
          Answer options for question {index + 1}
        </legend>
        {question.options.map((text, i) => {
          const checked = selected === i;
          return (
            <label
              key={OPTION_LETTERS[i]}
              className={`nc-quiz-option${checked ? " is-selected" : ""}`}
            >
              <input
                type="radio"
                name={`answer-${question.id}`}
                value={i}
                checked={checked}
                onChange={() => onSelect(i)}
              />
              <span className="nc-quiz-option-letter" aria-hidden="true">
                {OPTION_LETTERS[i]}
              </span>
              <span className="nc-quiz-option-text">{text}</span>
              {checked && (
                <span className="nc-quiz-option-state">Selected</span>
              )}
            </label>
          );
        })}
      </fieldset>
    </article>
  );
}
