import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, ListChecks, MapPin } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";

import { LessonVisual } from "@/components/learning/LessonVisual";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LESSONS, getLesson } from "@/data/lessons";
import { getQuiz } from "@/data/quizzes";
import { useAuth } from "@/hooks/use-auth";
import { useLessonProgress } from "@/hooks/use-study-progress";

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
  notFoundComponent: () => (
    <div className="p-10 text-center">
      <p>Không tìm thấy bài học.</p>
      <Link to="/learning" className="mt-3 inline-block text-primary">← Tất cả bài học</Link>
    </div>
  ),
  component: LessonPage,
});

function LessonPage() {
  const l = Route.useLoaderData();
  const idx = LESSONS.findIndex((x) => x.slug === l.slug);
  const prev = LESSONS[idx - 1];
  const next = LESSONS[idx + 1];
  const quiz = l.quizId ? getQuiz(l.quizId) : null;
  const { user } = useAuth();
  const progress = useLessonProgress();
  const completed = progress.completed.has(l.slug);

  async function toggleComplete() {
    try {
      await progress.setComplete(l.slug, !completed);
      toast.success(completed ? "Đã bỏ đánh dấu hoàn thành" : "Đã lưu bài học vào tiến độ");
    } catch {
      toast.error("Chưa lưu được tiến độ", { description: "Hãy thử lại sau khi kiểm tra kết nối." });
    }
  }

  return (
    <article className="mx-auto max-w-4xl px-4 py-10">
      <Link to="/learning" className="inline-flex items-center gap-1 text-sm text-primary"><ArrowLeft className="h-4 w-4" /> Tất cả bài học</Link>
      <p className="label-mono mt-6 text-primary">Bài {idx + 1} / {LESSONS.length}</p>
      <h1 className="mt-2 text-3xl font-semibold md:text-4xl">{l.title}</h1>
      <p className="mt-3 text-muted-foreground md:text-lg">{l.summary}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Badge variant="signal">{l.level}</Badge>
        <Badge variant="muted"><Clock className="mr-1 h-3 w-3" /> {l.minutes} phút</Badge>
        {completed && <Badge variant="success"><CheckCircle2 className="mr-1 h-3 w-3" /> Đã hoàn thành</Badge>}
      </div>
      <div className="mt-5">
        {user ? (
          <Button variant={completed ? "subtle" : "signal"} disabled={progress.saving} onClick={() => void toggleComplete()}>
            <CheckCircle2 /> {progress.saving ? "Đang lưu…" : completed ? "Bỏ đánh dấu đã học" : "Đánh dấu đã học xong"}
          </Button>
        ) : (
          <p className="text-sm text-muted-foreground"><Link to="/login" search={{ redirect: `/learning/${l.slug}` }} className="text-primary">Đăng nhập</Link> để đánh dấu bài đã học và lưu tiến độ.</p>
        )}
      </div>

      <section className="mt-8" aria-label="Ghi nhớ nhanh">
        <p className="label-mono">Ghi nhớ nhanh</p>
        <ol className="mt-3 grid gap-3 md:grid-cols-3">
          {l.keyPoints.map((k, i) => (
            <li key={k} className="panel flex gap-3 p-4 text-sm">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary font-mono text-xs font-semibold text-primary-foreground">{i + 1}</span>
              <span>{k}</span>
            </li>
          ))}
        </ol>
      </section>

      <LessonVisual slug={l.slug} />

      {l.localContext && (
        <aside className="mt-6 flex flex-col gap-3 rounded-lg border border-primary/30 bg-primary/5 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-3">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div>
              <p className="label-mono text-primary">Liên hệ địa phương · Nhân Hà</p>
              <p className="mt-1 text-sm">{l.localContext}</p>
            </div>
          </div>
          {l.mapQuery && (
            <Button asChild variant="subtle" size="sm" className="shrink-0">
              <Link to="/map" search={{ q: l.mapQuery }}><MapPin /> Xem trên bản đồ</Link>
            </Button>
          )}
        </aside>
      )}

      <div className="mt-10 space-y-4 overflow-x-auto leading-relaxed [&_h2]:mt-10 [&_h2]:border-l-2 [&_h2]:border-primary [&_h2]:pl-3 [&_h2]:text-xl [&_h2]:font-semibold [&_li]:ml-5 [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_strong]:text-primary [&_table]:w-full [&_table]:text-sm [&_td]:border [&_td]:border-border [&_td]:p-2 [&_th]:border [&_th]:border-border [&_th]:bg-surface-2 [&_th]:p-2 [&_th]:text-left [&_ul]:list-disc [&_ul]:space-y-1.5">
        <ReactMarkdown>{l.body}</ReactMarkdown>
      </div>

      {quiz && (
        <div className="panel mt-10 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="label-mono text-primary">Kiểm tra kiến thức</p>
            <p className="mt-1 font-semibold">{quiz.title}</p>
            <p className="text-sm text-muted-foreground">{quiz.questions.length} câu hỏi, có giải thích đáp án.</p>
          </div>
          <Button asChild variant="signal">
            <Link to="/quiz" search={{ id: quiz.id }}><ListChecks /> Làm bài kiểm tra</Link>
          </Button>
        </div>
      )}

      <nav className="mt-8 grid gap-3 sm:grid-cols-2" aria-label="Chuyển bài học">
        {prev ? (
          <Link to="/learning/$slug" params={{ slug: prev.slug }} className="panel block p-4 hover:border-primary/40">
            <span className="label-mono">← Bài trước</span>
            <span className="mt-1 block font-medium">{prev.title}</span>
          </Link>
        ) : <span />}
        {next && (
          <Link to="/learning/$slug" params={{ slug: next.slug }} className="panel block p-4 text-right hover:border-primary/40">
            <span className="label-mono inline-flex items-center gap-1">Bài tiếp theo <ArrowRight className="h-3 w-3" /></span>
            <span className="mt-1 block font-medium">{next.title}</span>
          </Link>
        )}
      </nav>
    </article>
  );
}
