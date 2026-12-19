import { redirect } from "next/navigation";

// The sidebar links to /practice-quizzes. This alternate spelling used to
// render the same placeholder, so it now forwards to the real page.
export default function Page() {
  redirect("/practice-quizzes");
}
