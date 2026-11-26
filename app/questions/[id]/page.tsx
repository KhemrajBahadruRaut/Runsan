import { Suspense } from "react";
import QuestionDetailClient from "./QuestionDetailClient";

function QuestionLoading() {
  return <main className="mx-auto w-full max-w-4xl space-y-5 px-4 py-8"><div className="animate-pulse rounded-panel border border-line bg-white p-8"><div className="h-5 w-2/3 rounded bg-mist"/><div className="mt-4 h-4 w-full rounded bg-mist"/></div></main>;
}

export default function QuestionDetailPage({ params }: PageProps<"/questions/[id]">) {
  return <Suspense fallback={<QuestionLoading/>}>{params.then(({ id }) => <QuestionDetailClient id={id}/>)}</Suspense>;
}
