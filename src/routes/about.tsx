import { createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/common/states";
import { COMMUNE_FACTS } from "@/data/nhanha";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Giới thiệu — Nhân Hà 3D Trafficverse" },
      { name: "description", content: "Giới thiệu dự án giáo dục an toàn giao thông cho học sinh xã Nhân Hà, Ninh Bình." },
      { property: "og:title", content: "Giới thiệu dự án Nhân Hà 3D Trafficverse" },
      { property: "og:description", content: "Dự án giáo dục an toàn giao thông ứng dụng bản đồ số." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <PageHeader eyebrow="Giới thiệu" title="Về dự án" description="Biến mỗi cung đường thành một lớp học an toàn." />
      <p>
        Xã Nhân Hà được thành lập từ {COMMUNE_FACTS.formedFrom.join(", ")} theo {COMMUNE_FACTS.resolution}, có hiệu lực từ {COMMUNE_FACTS.effectiveDate}.
        Diện tích {COMMUNE_FACTS.areaKm2} km², dân số {COMMUNE_FACTS.population.toLocaleString("vi-VN")} người.
      </p>
      <p className="text-sm text-muted-foreground">
        Dữ liệu bản đồ © OpenStreetMap contributors. Nội dung mang tính học tập, không phải dữ liệu chính thức.
      </p>
    </div>
  );
}
