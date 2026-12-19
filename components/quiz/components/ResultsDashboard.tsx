"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { getTopic } from "../data";
import type { BreakdownRow, QuizResult, TopicId } from "../types";
import AnswerReview from "./AnswerReview";

interface Props {
  result: QuizResult;
  onRetry: () => void;
  onDashboard: () => void;
}

function Breakdown({ title, rows }: { title: string; rows: BreakdownRow[] }) {
  return (
    <div>
      <h3 className="nc-quiz-subtitle">{title}</h3>
      <ul className="nc-quiz-breakdown">
        {rows.map((row) => (
          <li key={row.key}>
            <div className="nc-quiz-breakdown-top">
              <span>{row.label}</span>
              <span className="nc-quiz-hint">
                {row.correct} / {row.total} ({row.percentage}%)
              </span>
            </div>
            <div className="nc-quiz-progress" aria-hidden="true">
              <div
                className="nc-quiz-progress-fill"
                style={{ width: `${row.percentage}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function ResultsDashboard({
  result,
  onRetry,
  onDashboard,
}: Props) {
  const { band } = result;

  // Suggest the weakest topic when several were practised.
  const weakest =
    result.byTopic.length > 1
      ? [...result.byTopic].sort((a, b) => a.percentage - b.percentage)[0]
      : null;
  const weakestTopic =
    weakest && weakest.percentage < 100 ? getTopic(weakest.key as TopicId) : null;

  const stats = [
    { label: "Total questions", value: result.total, tone: "" },
    { label: "Correct", value: result.correct, tone: "is-right" },
    { label: "Incorrect", value: result.incorrect, tone: "is-wrong" },
    { label: "Unanswered", value: result.unanswered, tone: "is-open" },
  ];

  return (
    <div className="nc-quiz-results">
      <header className="nc-quiz-results-head">
        <div>
          <h1 className="nc-quiz-h1">Quiz results</h1>
          <p className="nc-quiz-hint">
            Here is how you did. Review every answer below.
          </p>
        </div>
        <div className="nc-quiz-inline-actions">
          <button type="button" className="nc-btn" onClick={onRetry}>
            Retry quiz
          </button>
          <button type="button" className="nc-btn-outline" onClick={onDashboard}>
            Back to dashboard
          </button>
        </div>
      </header>

      <section className="nc-card nc-quiz-panel">
        <div className={`nc-quiz-score nc-quiz-tone--${band.tone}`}>
          <div
            className="nc-quiz-ring"
            style={{ "--p": result.percentage } as CSSProperties}
            role="img"
            aria-label={`Score ${result.correct} out of ${result.total}, ${result.percentage} percent`}
          >
            <div className="nc-quiz-ring-inner">
              <strong>{result.percentage}%</strong>
              <span>
                {result.correct} / {result.total}
              </span>
            </div>
          </div>

          <div>
            <p className="nc-quiz-hint">Final score</p>
            <p className="nc-quiz-score-line">
              {result.correct} out of {result.total} ({result.percentage}%)
            </p>
            <p>
              <span className="nc-quiz-band">{band.label}</span>
            </p>
            <p className="nc-quiz-summary-text">{band.message}</p>
            {weakest && weakestTopic && (
              <p className="nc-quiz-hint">
                Weakest topic: {weakest.label} ({weakest.correct} of{" "}
                {weakest.total} correct).{" "}
                <Link href={weakestTopic.href} className="nc-accent-text nc-quiz-link">
                  Open the {weakestTopic.name} lab
                </Link>
              </p>
            )}
          </div>
        </div>

        <dl className="nc-quiz-stats">
          {stats.map((stat) => (
            <div key={stat.label} className={`nc-quiz-stat ${stat.tone}`}>
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {(result.byTopic.length > 1 || result.byDifficulty.length > 1) && (
        <section className="nc-card nc-quiz-panel nc-quiz-breakdowns">
          {result.byTopic.length > 1 && (
            <Breakdown title="By topic" rows={result.byTopic} />
          )}
          {result.byDifficulty.length > 1 && (
            <Breakdown title="By difficulty" rows={result.byDifficulty} />
          )}
        </section>
      )}

      <AnswerReview items={result.items} />
    </div>
  );
}
