"use client";

import { useState } from "react";
import { OPTION_LETTERS } from "../config/quizConfig";
import type { ReviewItem } from "../types";
import DifficultyBadge from "./DifficultyBadge";

type Filter = "all" | "incorrect" | "unanswered" | "correct";
type ItemState = Exclude<Filter, "all">;

function stateOf(item: ReviewItem): ItemState {
  if (item.selectedIndex === null) return "unanswered";
  return item.isCorrect ? "correct" : "incorrect";
}

const STATE_LABEL: Record<ItemState, string> = {
  correct: "Correct",
  incorrect: "Incorrect",
  unanswered: "Not answered",
};

function describeOption(item: ReviewItem, index: number | null): string {
  if (index === null) return "Not answered";
  return `${OPTION_LETTERS[index]}) ${item.question.options[index]}`;
}

export default function AnswerReview({
  items,
}: {
  items: readonly ReviewItem[];
}) {
  const [filter, setFilter] = useState<Filter>("all");

  const counts: Record<Filter, number> = {
    all: items.length,
    incorrect: items.filter((i) => stateOf(i) === "incorrect").length,
    unanswered: items.filter((i) => stateOf(i) === "unanswered").length,
    correct: items.filter((i) => stateOf(i) === "correct").length,
  };

  const visible =
    filter === "all" ? items : items.filter((i) => stateOf(i) === filter);

  const filters: { value: Filter; label: string }[] = [
    { value: "all", label: "All" },
    { value: "incorrect", label: "Incorrect" },
    { value: "unanswered", label: "Unanswered" },
    { value: "correct", label: "Correct" },
  ];

  return (
    <section className="nc-quiz-review" aria-labelledby="nc-quiz-review-title">
      <div className="nc-quiz-section-head">
        <div>
          <h2 id="nc-quiz-review-title" className="nc-quiz-title">
            Answer review
          </h2>
          <p className="nc-quiz-hint">
            See what you chose, the correct answer, and why it is correct.
          </p>
        </div>
        <div className="nc-quiz-chips" role="group" aria-label="Filter review">
          {filters.map((f) => (
            <button
              key={f.value}
              type="button"
              className={`nc-quiz-chip${filter === f.value ? " is-active" : ""}`}
              aria-pressed={filter === f.value}
              onClick={() => setFilter(f.value)}
            >
              {f.label} ({counts[f.value]})
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="nc-card nc-quiz-panel">
          <p className="nc-quiz-hint">No questions in this category.</p>
        </div>
      ) : (
        <ol className="nc-quiz-review-list">
          {visible.map((item) => {
            const state = stateOf(item);
            const { question } = item;
            return (
              <li key={question.id} className="nc-card nc-quiz-panel nc-quiz-review-item">
                <div className="nc-quiz-meta">
                  <span className="nc-quiz-qlabel">Question {item.number}</span>
                  <span className="nc-quiz-pill">{item.topicName}</span>
                  <DifficultyBadge difficulty={question.difficulty} />
                  <span className={`nc-quiz-badge nc-quiz-badge--${state}`}>
                    {STATE_LABEL[state]}
                  </span>
                </div>

                <h3 className="nc-quiz-qtext">{question.question}</h3>

                <dl className="nc-quiz-answers">
                  <div className={state === "correct" ? "is-right" : state === "incorrect" ? "is-wrong" : ""}>
                    <dt>Your answer</dt>
                    <dd>{describeOption(item, item.selectedIndex)}</dd>
                  </div>
                  <div className="is-right">
                    <dt>Correct answer</dt>
                    <dd>{describeOption(item, question.correctIndex)}</dd>
                  </div>
                </dl>

                <p className="nc-quiz-explain">
                  <strong>Why: </strong>
                  {question.explanation}
                </p>

                <details className="nc-quiz-details">
                  <summary>Show all options</summary>
                  <ul>
                    {question.options.map((text, i) => {
                      const tags: string[] = [];
                      if (i === question.correctIndex) tags.push("Correct answer");
                      if (i === item.selectedIndex) tags.push("Your answer");
                      return (
                        <li
                          key={OPTION_LETTERS[i]}
                          className={
                            i === question.correctIndex
                              ? "is-right"
                              : i === item.selectedIndex
                                ? "is-wrong"
                                : ""
                          }
                        >
                          <span className="nc-quiz-option-letter" aria-hidden="true">
                            {OPTION_LETTERS[i]}
                          </span>
                          <span className="nc-quiz-option-text">{text}</span>
                          {tags.length > 0 && (
                            <span className="nc-quiz-option-state">
                              {tags.join(", ")}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </details>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
