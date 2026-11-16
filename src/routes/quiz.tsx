import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";

import { PageHeader } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { QUIZZES, getQuiz, scoreQuiz } from "@/data/quizzes";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/quiz")({
  validateSearch: (s: Record<string, unknown>): { id?: string } => ({
    id: typeof s["id"] === "string" ? (s["id"] as string) : undefined,
  }),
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
      {quiz ? <QuizRunner key={quiz.id} quizId={quiz.id} /> : (
        <>
          <PageHeader eyebrow="Kiểm tra" title="Chọn bài kiểm tra" />
          <div className="mt-6 grid gap-3">
            {QUIZZES.map((q) => (
              <Link key={q.id} to="/quiz" search={{ id: q.id }} className="panel block p-5 hover:border-primary/40">
                <h2 className="font-semibold">{q.title}</h2>
                <p className="text-sm text-muted-foreground">{q.description} · {q.questions.length} câu</p>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function QuizRunner({ quizId }: { quizId: string }) {
  const quiz = getQuiz(quizId)!;
  const { user } = useAuth();
  const [answers, setAnswers] = useState<(number | null)[]>(() => quiz.questions.map(() => null));
  const [done, setDone] = useState(false);
  const result = scoreQuiz(quiz, answers);

  async function finish() {
    setDone(true);
    if (user) {
      const { error } = await supabase.from("quiz_attempts").insert({
        user_id: user.id, quiz_id: quiz.id, score: result.score, total: result.total, answers,
      });
      if (error) toast.error("Không lưu được kết quả");
    }
  }

  return (
    <div>
      <Link to="/quiz" search={{ id: undefined }} className="text-sm text-primary">← Tất cả bài kiểm tra</Link>
      <h1 className="mt-4 text-2xl font-semibold">{quiz.title}</h1>
      <ol className="mt-6 space-y-6">
        {quiz.questions.map((q, i) => (
          <li key={i} className="panel p-5">
            <p className="font-medium">{i + 1}. {q.q}</p>
            <div className="mt-3 grid gap-2">
              {q.options.map((o, j) => (
                <button
                  key={j}
                  disabled={done}
                  onClick={() => setAnswers((a) => a.map((x, k) => (k === i ? j : x)))}
                  className={cn(
                    "rounded-md border px-3 py-2 text-left text-sm",
                    answers[i] === j ? "border-primary bg-primary/10" : "border-border",
                    done && j === q.answer && "border-success bg-success/10",
                  )}
                >{o}</button>
              ))}
            </div>
            {done && <p className="mt-3 text-sm text-muted-foreground">{q.explain}</p>}
          </li>
        ))}
      </ol>
      {done ? (
        <p className="mt-6 text-lg font-semibold">
          Kết quả: {result.score}/{result.total} — {result.passed ? "Đạt" : "Chưa đạt"}
          {!user && <span className="block text-sm font-normal text-muted-foreground">Đăng nhập để lưu kết quả.</span>}
        </p>
      ) : (
        <Button variant="signal" className="mt-6" onClick={() => void finish()}>Nộp bài</Button>
      )}
    </div>
  );
}
