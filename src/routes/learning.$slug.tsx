import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import ReactMarkdown from "react-markdown";

import { Button } from "@/components/ui/button";
import { getLesson } from "@/data/lessons";

export const Route = createFileRoute("/learning/$slug")({
  loader: ({ params }) => {
    const lesson = getLesson(params.slug);
    if (!lesson) throw notFound();
    return lesson;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? "Bài học"} — Nhân Hà 3D Trafficverse` },
      { name: "description", content: loaderData?.summary ?? "Bài học an toàn giao thông." },
      { property: "og:title", content: loaderData?.title ?? "Bài học" },
      { property: "og:description", content: loaderData?.summary ?? "Bài học an toàn giao thông." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  errorComponent: () => <p className="p-10 text-center">Không tải được bài học.</p>,
  notFoundComponent: () => <p className="p-10 text-center">Không tìm thấy bài học.</p>,
  component: LessonPage,
});

function LessonPage() {
  const l = Route.useLoaderData();
  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/learning" className="text-sm text-primary">← Tất cả bài học</Link>
      <h1 className="mt-4 text-3xl font-semibold">{l.title}</h1>
      <p className="mt-2 text-muted-foreground">{l.summary}</p>
      <ul className="panel mt-6 space-y-2 p-5 text-sm">
        {l.keyPoints.map((k) => <li key={k}>• {k}</li>)}
      </ul>
      {l.localContext && <p className="mt-4 rounded-md border border-border p-4 text-sm">{l.localContext}</p>}
      <div className="mt-8 space-y-4 leading-relaxed [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_li]:ml-5 [&_ol]:list-decimal [&_table]:w-full [&_td]:border [&_td]:border-border [&_td]:p-2 [&_th]:border [&_th]:border-border [&_th]:p-2 [&_ul]:list-disc">
        <ReactMarkdown>{l.body}</ReactMarkdown>
      </div>
      {l.quizId && (
        <Button asChild variant="signal" className="mt-10">
          <Link to="/quiz" search={{ id: l.quizId }}>Làm bài kiểm tra</Link>
        </Button>
      )}
    </article>
  );
}
