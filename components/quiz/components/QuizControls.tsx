interface Props {
  canPrev: boolean;
  canNext: boolean;
  answered: boolean;
  saved: boolean;
  onPrev: () => void;
  onNext: () => void;
  onSkip: () => void;
  onClear: () => void;
  onSave: () => void;
  onSubmit: () => void;
}

export default function QuizControls({
  canPrev,
  canNext,
  answered,
  saved,
  onPrev,
  onNext,
  onSkip,
  onClear,
  onSave,
  onSubmit,
}: Props) {
  return (
    <div className="nc-quiz-controls" role="group" aria-label="Quiz controls">
      <button
        type="button"
        className="nc-btn-outline"
        onClick={onPrev}
        disabled={!canPrev}
      >
        Previous
      </button>
      <button
        type="button"
        className="nc-btn"
        onClick={onNext}
        disabled={!canNext}
      >
        Next
      </button>

      <button
        type="button"
        className="nc-btn-outline"
        onClick={onSkip}
        disabled={answered}
        title={answered ? "Already answered. Use Clear response to skip." : undefined}
      >
        Skip
      </button>
      <button
        type="button"
        className="nc-btn-outline"
        onClick={onClear}
        disabled={!answered}
      >
        Clear response
      </button>
      <button
        type="button"
        className={`nc-btn-outline nc-quiz-save${saved ? " is-saved" : ""}`}
        onClick={onSave}
        disabled={!answered}
        aria-pressed={saved}
        title={
          answered
            ? "Mark this question for review. Select it again to remove the mark."
            : "Select an answer first, then save it for review."
        }
      >
        {saved ? "✓ Saved" : "Save"}
      </button>

      <button
        type="button"
        className="nc-btn-outline nc-quiz-submit"
        onClick={onSubmit}
      >
        Submit quiz
      </button>
    </div>
  );
}
