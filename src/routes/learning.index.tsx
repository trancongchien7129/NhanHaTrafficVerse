import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Bike, BookOpen, Footprints, HardHat, MapPin, TrafficCone, Truck } from "lucide-react";

import { PageHeader } from "@/components/common/states";
import { Badge } from "@/components/ui/badge";
import { LESSONS } from "@/data/lessons";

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
      <PageHeader
        eyebrow="Học tập"
        title="Trung tâm học tập"
        description={`${LESSONS.length} bài học ngắn, mỗi bài có phần ghi nhớ nhanh, hình minh họa và bài kiểm tra đi kèm.`}
      />
      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {LESSONS.map((l, i) => {
          const Icon = ICONS[l.slug] ?? BookOpen;
          return (
            <Link key={l.slug} to="/learning/$slug" params={{ slug: l.slug }} className="panel group flex flex-col p-5 transition-colors hover:border-primary/40">
              <div className="flex items-start justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-md bg-primary/10 text-primary"><Icon className="h-5 w-5" /></span>
                <span className="font-mono text-xs text-muted-foreground">BÀI {String(i + 1).padStart(2, "0")}</span>
              </div>
              <h2 className="mt-4 text-lg font-semibold">{l.title}</h2>
              <p className="mt-2 flex-1 text-sm text-muted-foreground">{l.summary}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Badge variant="signal">{l.level}</Badge>
                <Badge variant="muted">{l.minutes} phút</Badge>
                {l.localContext && <Badge variant="success"><MapPin className="mr-1 h-3 w-3" /> Gắn địa phương</Badge>}
                <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
