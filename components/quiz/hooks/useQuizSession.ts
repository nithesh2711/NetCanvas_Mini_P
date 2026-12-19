"use client";

import { useCallback, useMemo, useReducer } from "react";
import type { AnswerMap, QuestionStatus, QuizQuestion } from "../types";

interface SessionState {
  current: number;
  total: number;
  /** Question id → chosen option index. */
  answers: Record<string, number>;
  skipped: Record<string, true>;
  /** Questions marked for later review (only possible once answered). */
  saved: Record<string, true>;
}

type SessionAction =
  | { type: "select"; id: string; option: number }
  | { type: "clear"; id: string }
  | { type: "toggleSave"; id: string }
  | { type: "skip"; id: string }
  | { type: "go"; index: number };

function init(total: number): SessionState {
  return { current: 0, total, answers: {}, skipped: {}, saved: {} };
}

function without<T>(record: Record<string, T>, key: string): Record<string, T> {
  if (!(key in record)) return record;
  const next = { ...record };
  delete next[key];
  return next;
}

function clampIndex(index: number, total: number): number {
  return Math.min(Math.max(index, 0), Math.max(total - 1, 0));
}

function reducer(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case "select":
      return {
        ...state,
        answers: { ...state.answers, [action.id]: action.option },
        skipped: without(state.skipped, action.id),
      };

    case "clear":
      return {
        ...state,
        answers: without(state.answers, action.id),
        skipped: without(state.skipped, action.id),
        saved: without(state.saved, action.id),
      };

    case "toggleSave": {
      if (!(action.id in state.answers)) return state;
      return {
        ...state,
        saved:
          action.id in state.saved
            ? without(state.saved, action.id)
            : { ...state.saved, [action.id]: true },
      };
    }

    case "skip": {
      if (action.id in state.answers) return state;
      return {
        ...state,
        skipped: { ...state.skipped, [action.id]: true },
        current: clampIndex(state.current + 1, state.total),
      };
    }

    case "go":
      return { ...state, current: clampIndex(action.index, state.total) };

    default:
      return state;
  }
}

export function useQuizSession(questions: readonly QuizQuestion[]) {
  const [state, dispatch] = useReducer(reducer, questions.length, init);

  const question = questions[state.current];

  const statusOf = useCallback(
    (id: string): QuestionStatus =>
      id in state.answers
        ? "answered"
        : id in state.skipped
          ? "skipped"
          : "unanswered",
    [state.answers, state.skipped],
  );

  const isSaved = useCallback(
    (id: string) => id in state.saved,
    [state.saved],
  );

  const counts = useMemo(() => {
    let answered = 0;
    let skipped = 0;
    for (const q of questions) {
      if (q.id in state.answers) answered += 1;
      else if (q.id in state.skipped) skipped += 1;
    }
    return {
      answered,
      skipped,
      unanswered: questions.length - answered,
      saved: Object.keys(state.saved).length,
    };
  }, [questions, state.answers, state.skipped, state.saved]);

  const selected = question.id in state.answers ? state.answers[question.id] : null;

  return {
    question,
    current: state.current,
    total: state.total,
    answers: state.answers as AnswerMap,
    selected,
    saved: isSaved(question.id),
    counts,
    statusOf,
    isSaved,
    select: (option: number) =>
      dispatch({ type: "select", id: question.id, option }),
    clear: () => dispatch({ type: "clear", id: question.id }),
    toggleSave: () => dispatch({ type: "toggleSave", id: question.id }),
    skip: () => dispatch({ type: "skip", id: question.id }),
    next: () => dispatch({ type: "go", index: state.current + 1 }),
    prev: () => dispatch({ type: "go", index: state.current - 1 }),
    goTo: (index: number) => dispatch({ type: "go", index }),
  };
}
