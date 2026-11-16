import { createFileRoute, Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { COMMUNE_FACTS } from "@/data/nhanha";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Nhân Hà 3D Trafficverse — Giáo dục an toàn giao thông" },
      { name: "description", content: "Nền tảng giáo dục an toàn giao thông ứng dụng bản đồ số cho học sinh xã Nhân Hà, Ninh Bình." },
      { property: "og:title", content: "Nhân Hà 3D Trafficverse" },
      { property: "og:description", content: "Biến mỗi cung đường thành một lớp học an toàn." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <section className="grid-bg">
      <div className="mx-auto max-w-[1200px] px-4 py-24 lg:px-6">
        <p className="label-mono text-primary">Xã Nhân Hà · Ninh Bình</p>
        <h1 className="mt-4 text-5xl font-semibold leading-tight md:text-7xl">
          NHÂN HÀ<br /><span className="text-signal">3D TRAFFICVERSE</span>
        </h1>
        <p className="mt-6 text-xl">Biến mỗi cung đường thành một lớp học an toàn.</p>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Nền tảng giáo dục an toàn giao thông ứng dụng bản đồ số, mô phỏng 3D và trí tuệ nhân tạo, giúp học sinh khám phá địa phương, nhận diện nguy cơ và hình thành kỹ năng tham gia giao thông an toàn.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild variant="signal" size="lg"><Link to="/map">Khám phá bản đồ</Link></Button>
          <Button asChild variant="subtle" size="lg"><Link to="/learning">Bắt đầu học tập</Link></Button>
        </div>
        <dl className="mt-16 grid max-w-xl grid-cols-2 gap-6">
          <div><dt className="label-mono">Diện tích</dt><dd className="text-2xl font-semibold">{COMMUNE_FACTS.areaKm2} km²</dd></div>
          <div><dt className="label-mono">Dân số</dt><dd className="text-2xl font-semibold">{COMMUNE_FACTS.population.toLocaleString("vi-VN")}</dd></div>
        </dl>
      </div>
    </section>
  );
}
