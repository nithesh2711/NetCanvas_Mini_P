"use client";

import { useCallback, useState } from "react";
import { useQuizSession } from "../hooks/useQuizSession";
import type { AnswerMap, QuizQuestion } from "../types";
import ConfirmDialog from "./ConfirmDialog";
import ProgressBar from "./ProgressBar";
import QuestionCard from "./QuestionCard";
import QuestionNavigator from "./QuestionNavigator";
import QuizControls from "./QuizControls";

interface Props {
  questions: readonly QuizQuestion[];
  onSubmit: (answers: AnswerMap) => void;
  onExit: () => void;
}

type DialogKind = "submit" | "exit" | null;

export default function QuizInterface({ questions, onSubmit, onExit }: Props) {
  const session = useQuizSession(questions);
  const [dialog, setDialog] = useState<DialogKind>(null);
  const closeDialog = useCallback(() => setDialog(null), []);

  const { counts, current, total } = session;
  const unansweredOnly = counts.unanswered - counts.skipped;

  return (
    <section className="nc-quiz-session" aria-label="Quiz in progress">
      <header className="nc-quiz-session-head">
        <div>
          <h1 className="nc-quiz-h1">Practice quiz</h1>
          <p className="nc-quiz-hint">
            Question {current + 1} of {total}. {counts.answered} of {total}{" "}
            answered.
          </p>
        </div>
        <button
          type="button"
          className="nc-btn-outline"
          onClick={() => setDialog("exit")}
        >
          Exit quiz
        </button>
      </header>

      <ProgressBar
        value={counts.answered}
        max={total}
        label="Questions answered"
      />

      <div className="nc-quiz-session-grid">
        <div className="nc-quiz-session-main">
          <QuestionCard
            key={session.question.id}
            question={session.question}
            index={current}
            total={total}
            selected={session.selected}
            onSelect={session.select}
          />
          <QuizControls
            canPrev={current > 0}
            canNext={current < total - 1}
            answered={session.selected !== null}
            saved={session.saved}
            onPrev={session.prev}
            onNext={session.next}
            onSkip={session.skip}
            onClear={session.clear}
            onSave={session.toggleSave}
            onSubmit={() => setDialog("submit")}
          />
        </div>

        <QuestionNavigator
          questions={questions}
          currentIndex={current}
          statusOf={session.statusOf}
          isSaved={session.isSaved}
          counts={counts}
          onGo={session.goTo}
        />
      </div>

      {dialog === "submit" && (
        <ConfirmDialog
          title="Submit your quiz?"
          confirmLabel="Submit quiz"
          cancelLabel="Keep working"
          onCancel={closeDialog}
          onConfirm={() => onSubmit(session.answers)}
        >
          <p>
            You have answered {counts.answered} of {total} questions.
          </p>
          {counts.unanswered > 0 && (
            <p>
              {counts.unanswered} will count as unanswered ({counts.skipped}{" "}
              skipped, {unansweredOnly} never answered).
            </p>
          )}
          {counts.saved > 0 && (
            <p>
              {counts.saved} {counts.saved === 1 ? "question is" : "questions are"}{" "}
              still saved for review.
            </p>
          )}
        </ConfirmDialog>
      )}

      {dialog === "exit" && (
        <ConfirmDialog
          title="Exit this quiz?"
          confirmLabel="Exit quiz"
          cancelLabel="Keep working"
          onCancel={closeDialog}
          onConfirm={onExit}
        >
          <p>Your answers will be lost and nothing will be scored.</p>
        </ConfirmDialog>
      )}
    </section>
  );
}
