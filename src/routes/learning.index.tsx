import { createFileRoute, Link } from "@tanstack/react-router";

import { PageHeader } from "@/components/common/states";
import { Badge } from "@/components/ui/badge";
import { LESSONS } from "@/data/lessons";

export const Route = createFileRoute("/learning/")({
  head: () => ({
    meta: [
      { title: "Học tập — Nhân Hà 3D Trafficverse" },
      { name: "description", content: "Các bài học an toàn giao thông cho học sinh: đi bộ, xe đạp, mũ bảo hiểm, biển báo, nút giao." },
      { property: "og:title", content: "Trung tâm học tập an toàn giao thông" },
      { property: "og:description", content: "Bài học an toàn giao thông gắn với đường sá xã Nhân Hà." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LearningPage,
});

function LearningPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 lg:px-6">
      <PageHeader eyebrow="Học tập" title="Trung tâm học tập" description="Chọn một bài học để bắt đầu." />
      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {LESSONS.map((l) => (
          <Link key={l.slug} to="/learning/$slug" params={{ slug: l.slug }} className="panel block p-5 hover:border-primary/40">
            <div className="flex gap-2">
              <Badge variant="signal">{l.level}</Badge>
              <Badge variant="muted">{l.minutes} phút</Badge>
            </div>
            <h2 className="mt-3 text-lg font-semibold">{l.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{l.summary}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
