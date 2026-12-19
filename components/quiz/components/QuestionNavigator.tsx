import type { QuestionStatus, QuizQuestion } from "../types";

interface Props {
  questions: readonly QuizQuestion[];
  currentIndex: number;
  statusOf: (id: string) => QuestionStatus;
  isSaved: (id: string) => boolean;
  counts: {
    answered: number;
    skipped: number;
    unanswered: number;
    saved: number;
  };
  onGo: (index: number) => void;
}

const STATUS_TEXT: Record<QuestionStatus, string> = {
  answered: "answered",
  skipped: "skipped",
  unanswered: "not answered",
};

export default function QuestionNavigator({
  questions,
  currentIndex,
  statusOf,
  isSaved,
  counts,
  onGo,
}: Props) {
  return (
    <aside className="nc-card nc-quiz-panel nc-quiz-nav" aria-label="Question navigation">
      <h2 className="nc-quiz-title">Questions</h2>
      <p className="nc-quiz-hint">
        {counts.answered} answered, {counts.skipped} skipped,{" "}
        {counts.unanswered - counts.skipped} unanswered, {counts.saved} saved
      </p>

      <div className="nc-quiz-qgrid">
        {questions.map((question, index) => {
          const status = statusOf(question.id);
          const saved = isSaved(question.id);
          const current = index === currentIndex;
          const label = `Question ${index + 1}, ${STATUS_TEXT[status]}${
            saved ? ", saved for review" : ""
          }${current ? ", current question" : ""}`;

          return (
            <button
              key={question.id}
              type="button"
              className={[
                "nc-quiz-qnum",
                `is-${status}`,
                saved ? "is-saved" : "",
                current ? "is-current" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              aria-label={label}
              aria-current={current ? "step" : undefined}
              onClick={() => onGo(index)}
            >
              {index + 1}
            </button>
          );
        })}
      </div>

      <ul className="nc-quiz-legend" aria-label="Legend">
        <li>
          <span className="nc-quiz-qnum nc-quiz-swatch is-answered" aria-hidden="true" />
          Answered
        </li>
        <li>
          <span className="nc-quiz-qnum nc-quiz-swatch is-unanswered" aria-hidden="true" />
          Unanswered
        </li>
        <li>
          <span className="nc-quiz-qnum nc-quiz-swatch is-skipped" aria-hidden="true" />
          Skipped
        </li>
        <li>
          <span className="nc-quiz-qnum nc-quiz-swatch is-unanswered is-saved" aria-hidden="true" />
          Saved for review
        </li>
        <li>
          <span className="nc-quiz-qnum nc-quiz-swatch is-unanswered is-current" aria-hidden="true" />
          Current
        </li>
      </ul>
    </aside>
  );
}
