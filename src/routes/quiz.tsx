import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { BookOpen, Check, RotateCcw, Save, Trophy, X } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/common/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { getLesson } from "@/data/lessons";
import { PASS_RATIO, QUIZZES, getQuiz, passMark, scoreQuiz } from "@/data/quizzes";
import { useAuth } from "@/hooks/use-auth";
import { useStudyAttempts } from "@/hooks/use-study-progress";
import { supabase } from "@/integrations/supabase/client";
import { bestAttempts, parseAnswerDraft } from "@/lib/study";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/quiz")({
  validateSearch: (s: Record<string, unknown>): { id?: string } =>
    typeof s["id"] === "string" ? { id: s["id"] } : {},
  head: () => ({
    meta: [
      { title: "Kiểm tra — Nhân Hà 3D Trafficverse" },
      { name: "description", content: "Bài kiểm tra kiến thức an toàn giao thông có giải thích đáp án." },
      { property: "og:title", content: "Kiểm tra kiến thức an toàn giao thông" },
      { property: "og:description", content: "Trắc nghiệm an toàn giao thông cho học sinh." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: QuizPage,
});

function QuizPage() {
  const { id } = Route.useSearch();
  const quiz = id ? getQuiz(id) : null;
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      {quiz ? <QuizRunner key={quiz.id} quizId={quiz.id} /> : <QuizList unknownId={!!id} />}
    </div>
  );
}

function QuizList({ unknownId }: { unknownId: boolean }) {
  const { user } = useAuth();
  const attempts = useStudyAttempts();
  const best = bestAttempts(attempts.data ?? []);
  return (
    <>
      <PageHeader
        eyebrow="Kiểm tra"
        title="Chọn bài kiểm tra"
        description={`${QUIZZES.length} bài trắc nghiệm có giải thích đáp án. Cần đúng từ ${Math.round(PASS_RATIO * 100)}% số câu để đạt.`}
      />
      {unknownId && <p className="mt-6 rounded-md border border-warning/30 bg-warning/10 p-3 text-sm text-warning">Không tìm thấy bài kiểm tra này. Hãy chọn một bài bên dưới.</p>}
      <div className="mt-6 grid gap-3">
        {QUIZZES.map((q, i) => {
          const b = best.get(q.id);
          return (
            <Link key={q.id} to="/quiz" search={{ id: q.id }} className="panel flex items-center gap-4 p-5 transition-colors hover:border-primary/40">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-primary/10 font-mono text-sm text-primary">{String(i + 1).padStart(2, "0")}</span>
              <div className="min-w-0 flex-1">
                <h2 className="font-semibold">{q.title}</h2>
                <p className="text-sm text-muted-foreground">{q.description} · {q.questions.length} câu</p>
              </div>
              {b && (
                <Badge variant={b.score >= passMark(b.total) ? "success" : "warning"} className="shrink-0">
                  Tốt nhất {b.score}/{b.total}
                </Badge>
              )}
            </Link>
          );
        })}
      </div>
      {!user && (
        <p className="mt-6 text-sm text-muted-foreground">
          <Link to="/login" search={{ redirect: "/quiz" }} className="text-primary">Đăng nhập</Link> để lưu kết quả và xem điểm cao nhất của mình.
        </p>
      )}
    </>
  );
}

function QuizRunner({ quizId }: { quizId: string }) {
  const quiz = getQuiz(quizId)!;
  const lesson = getLesson(quiz.lessonSlug);
  const { user } = useAuth();
  const qc = useQueryClient();
  const [answers, setAnswers] = useState<(number | null)[]>(() => quiz.questions.map(() => null));
  const [done, setDone] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [loadedDraftKey, setLoadedDraftKey] = useState("");
  const topRef = useRef<HTMLDivElement>(null);
  const result = scoreQuiz(quiz, answers);
  const answered = answers.filter((a) => a !== null).length;
  const total = quiz.questions.length;
  const storageKey = `nhanha:draft:quiz:${user?.id ?? "guest"}:${quiz.id}`;

  useEffect(() => {
    const saved = parseAnswerDraft(window.localStorage.getItem(storageKey), total);
    setAnswers(saved ?? quiz.questions.map(() => null));
    setDone(false);
    setLoadedDraftKey(storageKey);
    // Reload the draft when the account changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey, total]);

  useEffect(() => {
    if (loadedDraftKey !== storageKey || done) return;
    window.localStorage.setItem(storageKey, JSON.stringify(answers));
  }, [answers, done, loadedDraftKey, storageKey]);

  useEffect(() => {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [done, attempt]);

  async function finish() {
    if (answered < total) {
      const first = answers.findIndex((a) => a === null);
      toast.warning(`Còn ${total - answered} câu chưa trả lời`, { description: `Hãy trả lời câu ${first + 1} trước khi nộp bài.` });
      document.getElementById(`q-${first}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setDone(true);
    window.localStorage.removeItem(storageKey);
    if (user) {
      const { error } = await supabase.from("quiz_attempts").insert({
        user_id: user.id, quiz_id: quiz.id, score: result.score, total: result.total, answers,
      });
      if (error) toast.error("Không lưu được kết quả");
      else {
        toast.success("Đã lưu kết quả");
        void qc.invalidateQueries({ queryKey: ["quiz_attempts"] });
      }
    }
  }

  function retry() {
    setAnswers(quiz.questions.map(() => null));
    setDone(false);
    setAttempt((n) => n + 1);
    window.localStorage.removeItem(storageKey);
  }

  return (
    <div ref={topRef} className="scroll-mt-24">
      <Link to="/quiz" className="text-sm text-primary">← Tất cả bài kiểm tra</Link>
      <h1 className="mt-4 text-2xl font-semibold md:text-3xl">{quiz.title}</h1>
      <p className="mt-1 text-muted-foreground">{quiz.description}</p>

      {done ? (
        <div className={cn("panel mt-6 p-5", result.passed ? "border-success/40" : "border-warning/40")} role="status">
          <div className="flex items-center gap-4">
            <span className={cn("grid h-14 w-14 shrink-0 place-items-center rounded-full", result.passed ? "bg-success/15 text-success" : "bg-warning/15 text-warning")}>
              <Trophy className="h-6 w-6" />
            </span>
            <div>
              <p className="text-2xl font-semibold">{result.score}/{result.total} câu đúng</p>
              <p className={result.passed ? "text-success" : "text-warning"}>
                {result.passed ? "Đạt — em đã nắm vững bài học!" : `Chưa đạt — cần đúng ít nhất ${passMark(total)} câu.`}
              </p>
            </div>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">Xem lại giải thích ở từng câu bên dưới.{!user && " Đăng nhập để lưu kết quả."}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="signal" onClick={retry}><RotateCcw /> Làm lại</Button>
            {lesson && (
              <Button asChild variant="subtle"><Link to="/learning/$slug" params={{ slug: lesson.slug }}><BookOpen /> Ôn bài: {lesson.title}</Link></Button>
            )}
          </div>
        </div>
      ) : (
        <div className="sticky top-16 z-10 -mx-4 mt-6 bg-background/90 px-4 py-3 backdrop-blur">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="label-mono">Đã trả lời</span>
            <span className="inline-flex items-center gap-2 font-mono"><Save className="h-3.5 w-3.5 text-muted-foreground" />{answered}/{total}</span>
          </div>
          <Progress value={(answered / total) * 100} className="mt-2 h-1.5" />
        </div>
      )}

      <ol className="mt-6 space-y-5">
        {quiz.questions.map((q, i) => {
          const chosen = answers[i];
          const correct = chosen === q.answer;
          return (
            <li key={`${attempt}-${i}`} id={`q-${i}`} className={cn("panel scroll-mt-32 p-5", done && (correct ? "border-success/40" : "border-destructive/40"))}>
              <p className="font-medium"><span className="mr-2 font-mono text-primary">{i + 1}.</span>{q.q}</p>
              <div className="mt-3 grid gap-2" role="radiogroup" aria-label={`Câu ${i + 1}`}>
                {q.options.map((o, j) => {
                  const isAnswer = j === q.answer;
                  const isChosen = chosen === j;
                  return (
                    <button
                      key={j}
                      type="button"
                      role="radio"
                      aria-checked={isChosen}
                      disabled={done}
                      onClick={() => setAnswers((a) => a.map((x, k) => (k === i ? j : x)))}
                      className={cn(
                        "flex items-center gap-3 rounded-md border px-3 py-2.5 text-left text-sm transition-colors disabled:cursor-default",
                        !done && (isChosen ? "border-primary bg-primary/10" : "border-border hover:border-primary/40 hover:bg-accent"),
                        done && isAnswer && "border-success bg-success/10",
                        done && isChosen && !isAnswer && "border-destructive bg-destructive/10",
                        done && !isAnswer && !isChosen && "border-border opacity-60",
                      )}
                    >
                      <span className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-full border font-mono text-xs", isChosen && !done ? "border-primary bg-primary text-primary-foreground" : "border-border")}>
                        {done && isAnswer ? <Check className="h-3.5 w-3.5 text-success" /> : done && isChosen ? <X className="h-3.5 w-3.5 text-destructive" /> : String.fromCharCode(65 + j)}
                      </span>
                      {o}
                    </button>
                  );
                })}
              </div>
              {done && (
                <p className={cn("mt-3 rounded-md p-3 text-sm", correct ? "bg-success/10" : "bg-destructive/10")}>
                  <span className={cn("font-semibold", correct ? "text-success" : "text-destructive")}>{correct ? "Đúng. " : `Chưa đúng — đáp án ${String.fromCharCode(65 + q.answer)}. `}</span>
                  {q.explain}
                </p>
              )}
            </li>
          );
        })}
      </ol>

      {!done && (
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button variant="signal" size="lg" onClick={() => void finish()}>Nộp bài</Button>
          {answered < total && <span className="text-sm text-muted-foreground">Còn {total - answered} câu chưa trả lời</span>}
        </div>
      )}
    </div>
  );
}
