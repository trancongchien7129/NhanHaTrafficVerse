import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, X } from "lucide-react";

import { PageHeader } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { LicenseVisual } from "@/components/learning/LicenseVisual";
import { LICENSE_CHAPTERS, scoreLicense, type LicenseChapter } from "@/data/license";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/license")({
  head: () => ({
    meta: [
      { title: "Ôn thi giấy phép lái xe — Nhân Hà 3D Trafficverse" },
      { name: "description", content: "Bài học ôn lý thuyết GPLX: biển báo, luật giao thông, nhường đường và tình huống cơ bản." },
      { property: "og:title", content: "Ôn thi giấy phép lái xe" },
      { property: "og:description", content: "Biển báo, luật và tình huống cơ bản cho người chuẩn bị thi GPLX." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LicensePage,
});

function LicensePage() {
  const [active, setActive] = useState(LICENSE_CHAPTERS[0]!.id);
  const ch = LICENSE_CHAPTERS.find((c) => c.id === active)!;
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 lg:px-6">
      <PageHeader
        eyebrow="Ôn GPLX"
        title="Học lý thuyết giấy phép lái xe"
        description="4 chương ngắn về biển báo, luật và tình huống cơ bản, mỗi chương có câu hỏi tự kiểm tra. Đây là tài liệu ôn tập, không thay thế bộ đề thi chính thức."
      />
      <div className="mt-8 grid gap-6 lg:grid-cols-[260px_1fr]">
        <nav className="flex gap-2 overflow-x-auto lg:flex-col">
          {LICENSE_CHAPTERS.map((c) => (
            <button
              key={c.id}
              onClick={() => setActive(c.id)}
              className={cn("panel shrink-0 p-3 text-left text-sm transition-colors", c.id === active ? "border-primary text-primary" : "hover:border-primary/40")}
            >
              {c.title}
            </button>
          ))}
        </nav>
        <Chapter key={ch.id} ch={ch} />
      </div>
    </div>
  );
}

function Chapter({ ch }: { ch: LicenseChapter }) {
  const [picks, setPicks] = useState<(number | null)[]>(() => ch.quiz.map(() => null));
  const [done, setDone] = useState(false);
  return (
    <article className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">{ch.title}</h2>
        <p className="mt-1 text-muted-foreground">{ch.summary}</p>
      </div>
      <LicenseVisual chapterId={ch.id} />
      <div className="grid gap-3 md:grid-cols-2">
        {ch.points.map((p) => (
          <div key={p.title} className="panel p-4">
            <h3 className="font-semibold text-primary">{p.title}</h3>
            <p className="mt-1 text-sm">{p.text}</p>
          </div>
        ))}
      </div>
      <section className="panel space-y-5 p-5">
        <p className="label-mono text-primary">Tự kiểm tra</p>
        {ch.quiz.map((q, i) => (
          <div key={q.q}>
            <p className="font-medium">{i + 1}. {q.q}</p>
            <div className="mt-2 grid gap-2">
              {q.options.map((o, j) => {
                const picked = picks[i] === j;
                const right = done && j === q.answer;
                const wrong = done && picked && j !== q.answer;
                return (
                  <button
                    key={o}
                    disabled={done}
                    onClick={() => setPicks((p) => p.map((v, k) => (k === i ? j : v)))}
                    className={cn(
                      "flex items-center gap-2 rounded-md border px-3 py-2 text-left text-sm",
                      picked ? "border-primary" : "border-border",
                      right && "border-success text-success",
                      wrong && "border-destructive text-destructive",
                    )}
                  >
                    {right ? <Check className="h-4 w-4" /> : wrong ? <X className="h-4 w-4" /> : null}
                    {o}
                  </button>
                );
              })}
            </div>
            {done && <p className="mt-2 text-xs text-muted-foreground">{q.explain}</p>}
          </div>
        ))}
        {done ? (
          <div className="flex items-center gap-3">
            <p className="font-semibold">Đúng {scoreLicense(ch, picks)}/{ch.quiz.length} câu</p>
            <Button variant="subtle" onClick={() => { setPicks(ch.quiz.map(() => null)); setDone(false); }}>Làm lại</Button>
          </div>
        ) : (
          <Button variant="signal" disabled={picks.some((p) => p === null)} onClick={() => setDone(true)}>Chấm điểm</Button>
        )}
      </section>
    </article>
  );
}
