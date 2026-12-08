import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { BookOpen, Check, CheckCircle2, ListChecks, RotateCcw, Save, Trophy, X } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/common/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { LicenseVisual } from "@/components/learning/LicenseVisual";
import {
  LICENSE_CHAPTERS,
  LICENSE_PRACTICE_TOTAL,
  LICENSE_QUESTION_SOURCE,
  getLicensePractice,
  scoreLicenseQuestions,
  type LicenseChapter,
} from "@/data/license";
import { passMark } from "@/data/quizzes";
import { useAuth } from "@/hooks/use-auth";
import { useStudyAttempts } from "@/hooks/use-study-progress";
import { supabase } from "@/integrations/supabase/client";
import { bestAttempts, licenseAttemptId, parseAnswerDraft, type StudyAttempt } from "@/lib/study";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/license")({
  head: () => ({
    meta: [
      { title: "Ôn thi giấy phép lái xe — Nhân Hà 3D Trafficverse" },
      { name: "description", content: "Bốn chương ôn GPLX với 80 câu từ bộ 600 câu, hình biển báo, sa hình, lưu tiến độ và giải thích đáp án." },
      { property: "og:title", content: "Ôn thi giấy phép lái xe" },
      { property: "og:description", content: "Học biển báo, luật và tình huống với 80 câu luyện tập có lưu tiến độ." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LicensePage,
});

function LicensePage() {
  const [active, setActive] = useState(LICENSE_CHAPTERS[0]!.id);
  const { user } = useAuth();
  const attempts = useStudyAttempts();
  const chapter = LICENSE_CHAPTERS.find((item) => item.id === active)!;
  const best = useMemo(() => bestAttempts(attempts.data ?? []), [attempts.data]);
  const chapterAttempts = (attempts.data ?? []).filter((attempt) => attempt.quiz_id.startsWith("gplx-"));
  const bestByChapter = LICENSE_CHAPTERS.map((item) => best.get(licenseAttemptId(item.id)));
  const passedChapters = bestByChapter.filter((attempt) => attempt && attempt.score >= passMark(attempt.total)).length;
  const bestScore = bestByChapter.reduce((total, attempt) => total + (attempt?.score ?? 0), 0);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 lg:px-6">
      <PageHeader
        eyebrow="Ôn GPLX · Hạng B"
        title="Học lý thuyết giấy phép lái xe"
        description={`4 chương với ${LICENSE_PRACTICE_TOTAL} câu từ bộ 600 câu sát hạch, hình biển báo và sa hình gốc. Câu trả lời đang làm được lưu nháp trên thiết bị; đăng nhập để đồng bộ kết quả.`}
      />

      <section className="panel mt-8 p-5" aria-label="Tiến độ ôn GPLX">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="label-mono text-primary">Tiến độ của bạn</p>
            <p className="mt-1 text-lg font-semibold">{user ? `${passedChapters}/${LICENSE_CHAPTERS.length} chương đạt` : "Đăng nhập để theo dõi lâu dài"}</p>
          </div>
          <div className="flex gap-6 text-sm">
            <div><span className="block font-mono text-xl text-primary">{bestScore}/{LICENSE_PRACTICE_TOTAL}</span><span className="text-muted-foreground">Tổng điểm tốt nhất</span></div>
            <div><span className="block font-mono text-xl text-primary">{chapterAttempts.length}</span><span className="text-muted-foreground">Lượt đã nộp</span></div>
          </div>
        </div>
        <Progress value={(passedChapters / LICENSE_CHAPTERS.length) * 100} className="mt-4" />
        {!user && <p className="mt-3 text-sm text-muted-foreground"><Link to="/login" search={{ redirect: "/license" }} className="text-primary">Đăng nhập</Link> để lưu điểm và xem tiến độ trên các thiết bị.</p>}
        {attempts.isError && <p className="mt-3 text-sm text-warning">Chưa tải được kết quả đã lưu. Bạn vẫn có thể học và làm bài.</p>}
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
        <nav className="flex gap-2 overflow-x-auto lg:flex-col" aria-label="Các chương ôn GPLX">
          {LICENSE_CHAPTERS.map((item) => {
            const result = best.get(licenseAttemptId(item.id));
            return (
              <button
                key={item.id}
                onClick={() => setActive(item.id)}
                className={cn("panel min-w-56 shrink-0 p-4 text-left text-sm transition-colors lg:min-w-0", item.id === active ? "border-primary text-primary" : "hover:border-primary/40")}
              >
                <span className="block font-semibold">{item.title}</span>
                <span className="mt-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>20 câu luyện tập</span>
                  {result && <Badge variant={result.score >= passMark(result.total) ? "success" : "warning"}>{result.score}/{result.total}</Badge>}
                </span>
              </button>
            );
          })}
        </nav>
        <Chapter key={`${chapter.id}-${user?.id ?? "guest"}`} ch={chapter} best={best.get(licenseAttemptId(chapter.id))} />
      </div>
    </div>
  );
}

function Chapter({ ch, best }: { ch: LicenseChapter; best: StudyAttempt | undefined }) {
  const questions = useMemo(() => getLicensePractice(ch.id), [ch.id]);
  const total = questions.length;
  const [mode, setMode] = useState<"learn" | "practice">("learn");
  const [picks, setPicks] = useState<(number | null)[]>(() => questions.map(() => null));
  const [done, setDone] = useState(false);
  const [reviewWrong, setReviewWrong] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadedDraftKey, setLoadedDraftKey] = useState("");
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const storageKey = `nhanha:draft:gplx:${user?.id ?? "guest"}:${ch.id}`;
  const answered = picks.filter((answer) => answer !== null).length;
  const score = scoreLicenseQuestions(questions, picks);
  const passed = score >= passMark(total);
  const wrongCount = done ? total - score : 0;
  const shownQuestions = questions.map((question, index) => ({ question, index })).filter(({ index }) => !reviewWrong || picks[index] !== questions[index]!.answer);

  useEffect(() => {
    const saved = parseAnswerDraft(window.localStorage.getItem(storageKey), total);
    setPicks(saved ?? questions.map(() => null));
    setDone(false);
    setReviewWrong(false);
    setLoadedDraftKey(storageKey);
    // The chapter component is remounted for each account and chapter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey, total]);

  useEffect(() => {
    if (loadedDraftKey !== storageKey || done) return;
    window.localStorage.setItem(storageKey, JSON.stringify(picks));
  }, [done, loadedDraftKey, picks, storageKey]);

  async function finish() {
    if (answered < total) {
      const first = picks.findIndex((answer) => answer === null);
      toast.warning(`Còn ${total - answered} câu chưa trả lời`, { description: `Hãy trả lời câu ${first + 1} trước khi nộp bài.` });
      document.getElementById(`license-q-${first}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setDone(true);
    setReviewWrong(false);
    window.localStorage.removeItem(storageKey);
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from("quiz_attempts").insert({
      user_id: user.id,
      quiz_id: licenseAttemptId(ch.id),
      score,
      total,
      answers: picks,
    });
    setSaving(false);
    if (error) {
      toast.error("Đã chấm điểm nhưng chưa lưu được kết quả", { description: "Hãy kiểm tra kết nối rồi thử nộp lại." });
    } else {
      const savedAttempt: StudyAttempt = {
        quiz_id: licenseAttemptId(ch.id),
        score,
        total,
        created_at: new Date().toISOString(),
      };
      queryClient.setQueryData<StudyAttempt[]>(["quiz_attempts", user.id], (current) => [savedAttempt, ...(current ?? [])]);
      toast.success("Đã lưu kết quả ôn tập");
      await queryClient.invalidateQueries({ queryKey: ["quiz_attempts", user.id] });
    }
  }

  function retry() {
    setPicks(questions.map(() => null));
    setDone(false);
    setReviewWrong(false);
    window.localStorage.removeItem(storageKey);
  }

  return (
    <article className="min-w-0 space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-2xl font-semibold">{ch.title}</h2>
          {best && <Badge variant={best.score >= passMark(best.total) ? "success" : "warning"}>Tốt nhất {best.score}/{best.total}</Badge>}
        </div>
        <p className="mt-1 text-muted-foreground">{ch.summary}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button variant={mode === "learn" ? "signal" : "subtle"} onClick={() => setMode("learn")}><BookOpen /> Nội dung học</Button>
        <Button variant={mode === "practice" ? "signal" : "subtle"} onClick={() => setMode("practice")}><ListChecks /> Luyện 20 câu</Button>
      </div>

      {mode === "learn" ? (
        <>
          <LicenseVisual chapterId={ch.id} />
          <div className="grid gap-3 md:grid-cols-2">
            {ch.points.map((point) => (
              <div key={point.title} className="panel p-4">
                <h3 className="font-semibold text-primary">{point.title}</h3>
                <p className="mt-1 text-sm">{point.text}</p>
              </div>
            ))}
          </div>
          <div className="panel flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">Đã đọc phần lý thuyết?</p>
              <p className="mt-1 text-sm text-muted-foreground">Chuyển sang 20 câu có chấm điểm để ghi nhớ lâu hơn.</p>
            </div>
            <Button variant="signal" onClick={() => setMode("practice")}><ListChecks /> Bắt đầu luyện tập</Button>
          </div>
          <p className="text-xs text-muted-foreground">Nguồn câu hỏi: <a href={LICENSE_QUESTION_SOURCE} target="_blank" rel="noreferrer" className="text-primary underline-offset-4 hover:underline">Bộ 600 câu sát hạch lái xe áp dụng từ 01/06/2025</a>. Hình biển: QCVN 41:2024/BGTVT.</p>
        </>
      ) : (
        <section className="space-y-5" aria-label={`Luyện tập ${ch.title}`}>
          <div className="sticky top-16 z-10 -mx-1 bg-background/95 px-1 py-3 backdrop-blur">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="label-mono">Đã trả lời {answered}/{total}</span>
              {!done && <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Save className="h-3.5 w-3.5" /> Tự lưu nháp</span>}
            </div>
            <Progress value={done ? 100 : (answered / total) * 100} className="mt-2 h-1.5" />
          </div>

          {done && (
            <div className={cn("panel p-5", passed ? "border-success/40" : "border-warning/40")} role="status">
              <div className="flex items-start gap-4">
                <span className={cn("grid h-12 w-12 shrink-0 place-items-center rounded-full", passed ? "bg-success/15 text-success" : "bg-warning/15 text-warning")}><Trophy className="h-6 w-6" /></span>
                <div>
                  <p className="text-2xl font-semibold">{score}/{total} câu đúng</p>
                  <p className={passed ? "text-success" : "text-warning"}>{passed ? "Đạt — hãy tiếp tục chương tiếp theo." : `Chưa đạt — cần ít nhất ${passMark(total)} câu đúng.`}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{saving ? "Đang lưu kết quả…" : user ? "Kết quả đã được xử lý." : "Đăng nhập để lưu kết quả vào tiến độ."}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="signal" onClick={retry}><RotateCcw /> Làm lại 20 câu</Button>
                {wrongCount > 0 && <Button variant="subtle" onClick={() => setReviewWrong((value) => !value)}>{reviewWrong ? "Xem tất cả câu" : `Chỉ xem ${wrongCount} câu cần ôn`}</Button>}
              </div>
            </div>
          )}

          <ol className="space-y-5">
            {shownQuestions.map(({ question, index }) => {
              const chosen = picks[index];
              const correct = chosen === question.answer;
              return (
                <li key={question.sourceNumber ?? index} id={`license-q-${index}`} className={cn("panel scroll-mt-32 p-4 sm:p-5", done && (correct ? "border-success/40" : "border-destructive/40"))}>
                  <div className="flex items-start gap-3">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary/10 font-mono text-xs text-primary">{index + 1}</span>
                    <div>
                      {question.sourceNumber && <p className="label-mono text-muted-foreground">Câu gốc {question.sourceNumber}</p>}
                      <p className="mt-1 font-medium">{question.q}</p>
                    </div>
                  </div>
                  {question.image && <img src={question.image} alt={`Hình minh họa câu ${question.sourceNumber}`} className="mt-4 max-h-[430px] w-full rounded-md border border-border bg-surface-2 object-contain p-2" loading="lazy" />}
                  <div className="mt-4 grid gap-2" role="radiogroup" aria-label={`Câu ${index + 1}`}>
                    {question.options.map((option, optionIndex) => {
                      const isAnswer = optionIndex === question.answer;
                      const isChosen = chosen === optionIndex;
                      return (
                        <button
                          key={optionIndex}
                          type="button"
                          role="radio"
                          aria-checked={isChosen}
                          disabled={done}
                          onClick={() => setPicks((current) => current.map((value, answerIndex) => answerIndex === index ? optionIndex : value))}
                          className={cn(
                            "flex items-start gap-3 rounded-md border px-3 py-2.5 text-left text-sm transition-colors disabled:cursor-default",
                            !done && (isChosen ? "border-primary bg-primary/10" : "border-border hover:border-primary/40 hover:bg-accent"),
                            done && isAnswer && "border-success bg-success/10",
                            done && isChosen && !isAnswer && "border-destructive bg-destructive/10",
                            done && !isAnswer && !isChosen && "border-border opacity-60",
                          )}
                        >
                          <span className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-full border font-mono text-xs", isChosen && !done ? "border-primary bg-primary text-primary-foreground" : "border-border")}>
                            {done && isAnswer ? <Check className="h-3.5 w-3.5 text-success" /> : done && isChosen ? <X className="h-3.5 w-3.5 text-destructive" /> : String.fromCharCode(65 + optionIndex)}
                          </span>
                          <span>{option}</span>
                        </button>
                      );
                    })}
                  </div>
                  {done && (
                    <div className={cn("mt-3 rounded-md p-3 text-sm", correct ? "bg-success/10" : "bg-destructive/10")}>
                      <p className={cn("font-semibold", correct ? "text-success" : "text-destructive")}>{correct ? <><CheckCircle2 className="mr-1 inline h-4 w-4" />Chính xác.</> : `Chưa đúng — đáp án ${String.fromCharCode(65 + question.answer)}.`}</p>
                      <p className="mt-1 text-muted-foreground">{question.explain}</p>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>

          {!done && (
            <div className="panel flex flex-wrap items-center gap-3 p-4">
              <Button variant="signal" size="lg" onClick={() => void finish()}>Nộp bài 20 câu</Button>
              <span className="text-sm text-muted-foreground">{answered < total ? `Còn ${total - answered} câu chưa trả lời` : "Đã đủ câu trả lời, có thể nộp bài"}</span>
            </div>
          )}
        </section>
      )}
    </article>
  );
}
