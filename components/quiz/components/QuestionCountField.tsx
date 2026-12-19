"use client";

import { useId, useState } from "react";
import { COUNT_PRESETS, MAX_QUESTION_COUNT } from "../config/quizConfig";

interface Props {
  /** The size the student asked for (may exceed what is available). */
  requested: number;
  /** How many questions the current selection can offer. */
  available: number;
  onChange: (value: number) => void;
}

export default function QuestionCountField({
  requested,
  available,
  onChange,
}: Props) {
  const inputId = useId();
  // Raw text while typing, so the field can be emptied and retyped.
  const [draft, setDraft] = useState<string | null>(null);

  const typed = draft === null ? NaN : parseInt(draft, 10);
  const shownRequest = Number.isFinite(typed) ? typed : requested;
  const limited = available > 0 && shownRequest > available;
  const effective = Math.min(shownRequest, available);

  const presets = COUNT_PRESETS.filter((n) => n < available);

  return (
    <div className="nc-quiz-field">
      <label htmlFor={inputId} className="nc-quiz-label">
        Number of questions
      </label>
      <input
        id={inputId}
        type="number"
        inputMode="numeric"
        min={1}
        max={Math.max(available, 1)}
        value={draft ?? String(requested)}
        disabled={available === 0}
        onChange={(event) => {
          const text = event.target.value;
          setDraft(text);
          const parsed = parseInt(text, 10);
          if (Number.isFinite(parsed) && parsed >= 1) {
            onChange(Math.min(parsed, MAX_QUESTION_COUNT));
          }
        }}
        onBlur={() => setDraft(null)}
      />

      {available > 0 && (
        <div className="nc-quiz-chips" role="group" aria-label="Quick picks">
          {presets.map((n) => (
            <button
              key={n}
              type="button"
              className={`nc-quiz-chip${effective === n && !limited ? " is-active" : ""}`}
              onClick={() => {
                setDraft(null);
                onChange(n);
              }}
            >
              {n}
            </button>
          ))}
          <button
            type="button"
            className={`nc-quiz-chip${effective === available ? " is-active" : ""}`}
            onClick={() => {
              setDraft(null);
              onChange(available);
            }}
          >
            All ({available})
          </button>
        </div>
      )}

      {limited && (
        <p className="nc-quiz-note" role="status">
          Only {available} {available === 1 ? "question is" : "questions are"}{" "}
          available, so your quiz will have {available}.
        </p>
      )}
    </div>
  );
}
