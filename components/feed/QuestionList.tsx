import type { Question } from "../types";
import QuestionCard from "./QuestionCard";

export function QuestionSkeleton() {
  return <div aria-hidden="true" className="animate-pulse rounded-panel border border-line bg-white p-6"><div className="flex gap-3"><div className="h-10 w-10 rounded-full bg-mist"/><div className="space-y-2 pt-1"><div className="h-3 w-36 rounded bg-mist"/><div className="h-3 w-48 rounded bg-mist"/></div></div><div className="mt-5 h-6 w-4/5 rounded bg-mist"/><div className="mt-3 h-4 w-full rounded bg-mist"/><div className="mt-2 h-4 w-2/3 rounded bg-mist"/><div className="mt-7 h-9 rounded bg-mist"/></div>;
}

export default function QuestionList({ questions }: { questions: Question[] }) {
  return <div className="space-y-4">{questions.map((question) => <QuestionCard key={question.id} q={question} />)}</div>;
}
