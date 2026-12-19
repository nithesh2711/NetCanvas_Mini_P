"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { createDefaultConfig } from "./config/quizConfig";
import { ALL_TOPIC_IDS } from "./data";
import type { AnswerMap, QuizConfig, QuizQuestion, QuizResult } from "./types";
import { buildQuiz } from "./utils/buildQuiz";
import { evaluate } from "./utils/scoring";
import QuizDashboard from "./components/QuizDashboard";
import QuizInterface from "./components/QuizInterface";
import ResultsDashboard from "./components/ResultsDashboard";
import "./styles/quiz-module.css";

type Phase =
  | { name: "setup" }
  | { name: "quiz"; runId: number; questions: readonly QuizQuestion[] }
  | { name: "results"; result: QuizResult };

function scrollToTop() {
  window.scrollTo({ top: 0 });
}

export default function QuizModule({ className = "" }: { className?: string }) {
  const [config, setConfig] = useState<QuizConfig>(() =>
    createDefaultConfig(ALL_TOPIC_IDS),
  );
  const [phase, setPhase] = useState<Phase>({ name: "setup" });
  const runCounter = useRef(0);

  // Random selection happens here, in an event handler, never during render.
  const startQuiz = () => {
    const questions = buildQuiz(config);
    if (questions.length === 0) return;
    runCounter.current += 1;
    setPhase({ name: "quiz", runId: runCounter.current, questions });
    scrollToTop();
  };

  const submitQuiz = (questions: readonly QuizQuestion[], answers: AnswerMap) => {
    setPhase({ name: "results", result: evaluate(questions, answers) });
    scrollToTop();
  };

  const backToDashboard = () => {
    setPhase({ name: "setup" });
    scrollToTop();
  };

  return (
    <div className={`nc-quiz ${className}`.trim()}>
      {phase.name === "setup" && (
        <>
          <header className="nc-quiz-header">
            <Link href="/" className="nc-muted text-sm hover:underline">
              ← Back to Home
            </Link>
            <h1 className="nc-text mt-3 text-3xl font-bold tracking-tight">
              Practice Quizzes
            </h1>
            <p className="nc-muted mt-2 max-w-2xl">
              Test yourself with topic quizzes and get an explanation for every
              answer.
            </p>
          </header>
          <QuizDashboard
            config={config}
            onChange={setConfig}
            onStart={startQuiz}
          />
        </>
      )}

      {phase.name === "quiz" && (
        <QuizInterface
          key={phase.runId}
          questions={phase.questions}
          onSubmit={(answers) => submitQuiz(phase.questions, answers)}
          onExit={backToDashboard}
        />
      )}

      {phase.name === "results" && (
        <ResultsDashboard
          result={phase.result}
          onRetry={startQuiz}
          onDashboard={backToDashboard}
        />
      )}
    </div>
  );
}
