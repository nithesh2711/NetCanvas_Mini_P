import type { Metadata } from "next";
import QuizModule from "@/components/quiz";

export const metadata: Metadata = {
  title: "Practice Quizzes | NetCanvas",
  description:
    "Test yourself with networking quizzes on packets, routing, topologies and the OSI model, and get an explanation for every answer.",
};

export default function Page() {
  return <QuizModule />;
}
