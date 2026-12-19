"use client";

import {
  DIFFICULTY_FILTER_OPTIONS,
  DIFFICULTY_LABELS,
} from "../config/quizConfig";
import { ALL_QUESTIONS, ALL_TOPIC_IDS, QUIZ_TOPICS } from "../data";
import type { QuizConfig, QuizMode, TopicId } from "../types";
import { countAvailable, effectiveCount } from "../utils/buildQuiz";
import QuestionCountField from "./QuestionCountField";
import SegmentedControl from "./SegmentedControl";
import TopicSelector from "./TopicSelector";

interface Props {
  config: QuizConfig;
  onChange: (config: QuizConfig) => void;
  onStart: () => void;
}

const MODE_OPTIONS: readonly { value: QuizMode; label: string }[] = [
  { value: "custom", label: "Choose topics" },
  { value: "random", label: "Random mix" },
];

export default function QuizDashboard({ config, onChange, onStart }: Props) {
  const isRandom = config.mode === "random";
  const available = countAvailable(config);
  const count = effectiveCount(config);
  const canStart = count > 0;

  const update = (patch: Partial<QuizConfig>) =>
    onChange({ ...config, ...patch });

  const toggleTopic = (id: TopicId) =>
    update({
      topicIds: config.topicIds.includes(id)
        ? config.topicIds.filter((t) => t !== id)
        : [...config.topicIds, id],
    });

  const topicSummary = isRandom
    ? "All topics"
    : config.topicIds.length === 0
      ? "None selected"
      : config.topicIds.length === QUIZ_TOPICS.length
        ? "All topics"
        : QUIZ_TOPICS.filter((t) => config.topicIds.includes(t.id))
            .map((t) => t.name)
            .join(", ");

  const levelSummary = isRandom
    ? DIFFICULTY_LABELS.all
    : DIFFICULTY_LABELS[config.difficulty];

  return (
    <div className="nc-quiz-setup">
      <div className="nc-quiz-setup-main">
        <section className="nc-card nc-quiz-panel">
          <h2 className="nc-quiz-title">Quiz type</h2>
          <p className="nc-quiz-hint">
            Build a quiz from topics you choose, or let NetCanvas mix questions
            from everything.
          </p>
          <div className="nc-quiz-gap">
            <SegmentedControl
              label="Quiz type"
              options={MODE_OPTIONS}
              value={config.mode}
              onChange={(mode) => update({ mode })}
            />
          </div>
        </section>

        {isRandom ? (
          <section className="nc-card nc-quiz-panel">
            <h2 className="nc-quiz-title">Random mix</h2>
            <p className="nc-quiz-hint">
              Questions are drawn at random from all {QUIZ_TOPICS.length} topics
              and every difficulty level ({ALL_QUESTIONS.length} questions in
              total). No question appears twice in one quiz.
            </p>
          </section>
        ) : (
          <>
            <section className="nc-card nc-quiz-panel">
              <TopicSelector
                topics={QUIZ_TOPICS}
                selectedIds={config.topicIds}
                onToggle={toggleTopic}
                onSelectAll={() => update({ topicIds: [...ALL_TOPIC_IDS] })}
                onClear={() => update({ topicIds: [] })}
              />
            </section>

            <section className="nc-card nc-quiz-panel">
              <h2 className="nc-quiz-title">Difficulty</h2>
              <p className="nc-quiz-hint">
                Each topic has 8 easy, 9 medium and 8 hard questions.
              </p>
              <div className="nc-quiz-gap">
                <SegmentedControl
                  label="Difficulty"
                  options={DIFFICULTY_FILTER_OPTIONS}
                  value={config.difficulty}
                  onChange={(difficulty) => update({ difficulty })}
                />
              </div>
            </section>
          </>
        )}
      </div>

      <aside className="nc-card nc-quiz-panel nc-quiz-summary">
        <h2 className="nc-quiz-title">Your quiz</h2>

        <dl className="nc-quiz-facts">
          <div>
            <dt>Topics</dt>
            <dd>{topicSummary}</dd>
          </div>
          <div>
            <dt>Difficulty</dt>
            <dd>{levelSummary}</dd>
          </div>
          <div>
            <dt>Available</dt>
            <dd>
              {available} {available === 1 ? "question" : "questions"}
            </dd>
          </div>
        </dl>

        <QuestionCountField
          requested={config.questionCount}
          available={available}
          onChange={(questionCount) => update({ questionCount })}
        />

        <label className="nc-quiz-check-row">
          <input
            type="checkbox"
            checked={config.shuffle}
            onChange={(event) => update({ shuffle: event.target.checked })}
          />
          <span>Shuffle question order</span>
        </label>

        {!canStart && (
          <p className="nc-quiz-note" role="status">
            Select at least one topic to start.
          </p>
        )}

        <button
          type="button"
          className="nc-btn nc-quiz-start"
          disabled={!canStart}
          onClick={onStart}
        >
          Start quiz
          {canStart ? ` (${count} ${count === 1 ? "question" : "questions"})` : ""}
        </button>
      </aside>
    </div>
  );
}
