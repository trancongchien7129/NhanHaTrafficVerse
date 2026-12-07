import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Bike, BookOpen, CheckCircle2, Footprints, HardHat, ListChecks, MapPin, TrafficCone, Truck } from "lucide-react";

import { PageHeader } from "@/components/common/states";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { LESSONS } from "@/data/lessons";
import { PASS_RATIO, QUIZZES, passMark } from "@/data/quizzes";
import { useAuth } from "@/hooks/use-auth";
import { useLessonProgress, useStudyAttempts } from "@/hooks/use-study-progress";
import { bestAttempts } from "@/lib/study";

const ICONS: Record<string, typeof BookOpen> = {
  "di-bo-an-toan": Footprints,
  "xe-dap-an-toan": Bike,
  "mu-bao-hiem": HardHat,
  "bien-bao-co-ban": TrafficCone,
  "nut-giao-va-den-tin-hieu": TrafficCone,
  "diem-mu-xe-lon": Truck,
};

export const Route = createFileRoute("/learning/")({
  head: () => ({
    meta: [
      { title: "Học tập — Nhân Hà 3D Trafficverse" },
      { name: "description", content: "Bài học an toàn giao thông, bài kiểm tra có giải thích và theo dõi tiến độ cho học sinh." },
      { property: "og:title", content: "Trung tâm học tập an toàn giao thông" },
      { property: "og:description", content: "Học, ôn và kiểm tra kiến thức giao thông gắn với địa phương." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LearningPage,
});

function LearningPage() {
  const { user } = useAuth();
  const progress = useLessonProgress();
  const attempts = useStudyAttempts();
  const best = bestAttempts(attempts.data ?? []);
  const passedQuizzes = QUIZZES.filter((quiz) => {
    const attempt = best.get(quiz.id);
    return attempt && attempt.score >= passMark(attempt.total);
  }).length;
  const completedCount = LESSONS.filter((lesson) => progress.completed.has(lesson.slug)).length;
  const percent = (completedCount / LESSONS.length) * 100;

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 lg:px-6">
      <PageHeader
        eyebrow="Học tập"
        title="Trung tâm học tập"
        description={`${LESSONS.length} bài học có hình minh họa, tình huống thực hành và ${QUIZZES.length} bài kiểm tra có giải thích. Đánh dấu bài đã học để theo dõi tiến độ.`}
      />

      <section className="panel mt-8 p-5" aria-label="Tiến độ học tập">
        <div className="grid gap-5 sm:grid-cols-[1fr_auto_auto] sm:items-center">
          <div>
            <p className="label-mono text-primary">Hành trình của bạn</p>
            <p className="mt-1 font-semibold">{user ? `Hoàn thành ${completedCount}/${LESSONS.length} bài học` : "Đăng nhập để lưu hành trình học"}</p>
            <Progress value={percent} className="mt-3" />
          </div>
          <div className="flex items-center gap-2 text-sm"><CheckCircle2 className="h-5 w-5 text-success" /><span><strong className="font-mono text-lg">{completedCount}</strong> bài đã học</span></div>
          <Link to="/quiz" className="flex items-center gap-2 text-sm hover:text-primary"><ListChecks className="h-5 w-5 text-primary" /><span><strong className="font-mono text-lg">{passedQuizzes}/{QUIZZES.length}</strong> bài kiểm tra đạt</span></Link>
        </div>
        {!user && <p className="mt-3 text-sm text-muted-foreground"><Link to="/login" search={{ redirect: "/learning" }} className="text-primary">Đăng nhập</Link> để đồng bộ bài đã học và điểm kiểm tra. Bạn vẫn có thể học mà không cần tài khoản.</p>}
      </section>

      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {LESSONS.map((lesson, index) => {
          const Icon = ICONS[lesson.slug] ?? BookOpen;
          const completed = progress.completed.has(lesson.slug);
          const quiz = lesson.quizId ? best.get(lesson.quizId) : undefined;
          return (
            <Link key={lesson.slug} to="/learning/$slug" params={{ slug: lesson.slug }} className="panel group flex flex-col p-5 transition-colors hover:border-primary/40">
              <div className="flex items-start justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-md bg-primary/10 text-primary"><Icon className="h-5 w-5" /></span>
                {completed ? <Badge variant="success"><CheckCircle2 className="mr-1 h-3 w-3" /> Đã học</Badge> : <span className="font-mono text-xs text-muted-foreground">BÀI {String(index + 1).padStart(2, "0")}</span>}
              </div>
              <h2 className="mt-4 text-lg font-semibold">{lesson.title}</h2>
              <p className="mt-2 flex-1 text-sm text-muted-foreground">{lesson.summary}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Badge variant="signal">{lesson.level}</Badge>
                <Badge variant="muted">{lesson.minutes} phút</Badge>
                {quiz && <Badge variant={quiz.score / quiz.total >= PASS_RATIO ? "success" : "warning"}>Kiểm tra {quiz.score}/{quiz.total}</Badge>}
                {lesson.localContext && <Badge variant="success"><MapPin className="mr-1 h-3 w-3" /> Địa phương</Badge>}
                <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
