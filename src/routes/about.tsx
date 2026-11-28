import { createFileRoute, Link } from "@tanstack/react-router";

import { DataTiers } from "@/components/common/DataTiers";
import { PageHeader } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { COMMUNE_FACTS } from "@/data/nhanha";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Giới thiệu — Nhân Hà 3D Trafficverse" },
      { name: "description", content: "Giới thiệu dự án giáo dục an toàn giao thông cho học sinh xã Nhân Hà, Ninh Bình: mục tiêu, tính năng, nguồn dữ liệu." },
      { property: "og:title", content: "Giới thiệu dự án Nhân Hà 3D Trafficverse" },
      { property: "og:description", content: "Dự án giáo dục an toàn giao thông ứng dụng bản đồ số." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AboutPage,
});

const SECTIONS = [
  {
    title: "Vấn đề thực tiễn",
    items: [
      "Nhiều học sinh tự đi xe đạp, xe đạp điện đến trường qua Quốc lộ 38B, đường tỉnh và đường đê có xe tải lưu thông.",
      "Các cụm trường nằm gần trục đường chính; giờ tan học đông người và xe cùng lúc.",
      "Bài học an toàn giao thông thường chung chung, chưa gắn với chính những con đường các em đi hằng ngày.",
    ],
  },
  {
    title: "Giải pháp công nghệ",
    items: [
      "Bản đồ số của xã: trường học, chợ, tuyến đường, nút giao; nút giao nhập vào đường lớn được tô đỏ.",
      "Ảnh vệ tinh và liên kết ảnh thực tế (Google Street View) để nhận ra địa điểm quen thuộc.",
      "Cộng đồng báo cáo điểm nguy hiểm kèm ảnh; quản trị viên kiểm duyệt trước khi công khai.",
      "Bài học, bài kiểm tra và khu ôn thi giấy phép lái xe (biển báo, luật, tình huống).",
    ],
  },
  {
    title: "Giá trị giáo dục",
    items: [
      "Học sinh nhận diện được nguy cơ ngay trên tuyến đường mình đi.",
      "Giáo viên có công cụ trực quan cho tiết sinh hoạt, ngoại khóa an toàn giao thông.",
      "Phụ huynh và người dân cùng tham gia báo cáo, xây dựng cung đường an toàn.",
    ],
  },
];

function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-10 px-4 py-10">
      <PageHeader eyebrow="Giới thiệu" title="Về dự án Nhân Hà 3D Trafficverse" description="Biến những tuyến đường quen thuộc thành không gian học tập an toàn." />

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Xã Nhân Hà</h2>
        <p>
          Xã Nhân Hà (tỉnh Ninh Bình) được thành lập từ {COMMUNE_FACTS.formedFrom.join(", ")} theo {COMMUNE_FACTS.resolution}, có hiệu lực từ {COMMUNE_FACTS.effectiveDate}.
          Diện tích {COMMUNE_FACTS.areaKm2} km², dân số {COMMUNE_FACTS.population.toLocaleString("vi-VN")} người.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {SECTIONS.map((s) => (
          <div key={s.title} className="panel p-5">
            <h3 className="font-semibold text-primary">{s.title}</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {s.items.map((i) => <li key={i} className="flex gap-2"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-primary" />{i}</li>)}
            </ul>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Nguồn dữ liệu</h2>
        <DataTiers />
        <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          <li>Bản đồ nền và đường sá: © OpenStreetMap contributors.</li>
          <li>Ảnh vệ tinh: © Esri, Maxar, Earthstar Geographics.</li>
          <li>Trường học ở Nhân Thịnh, Xuân Khê (cũ): tổng hợp từ báo địa phương và danh bạ đơn vị, vị trí gần đúng.</li>
          <li>Mức chú ý của nút giao được ước tính từ cấp đường và địa điểm xung quanh, không phải số liệu tai nạn.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Giới hạn</h2>
        <p className="text-sm text-muted-foreground">
          Nội dung mang tính học tập, không phải dữ liệu chính thức của cơ quan quản lý. Phần ôn giấy phép lái xe là tài liệu tóm tắt, không thay thế bộ đề thi chính thức.
        </p>
      </section>

      <div className="flex flex-wrap gap-3">
        <Button asChild variant="signal"><Link to="/map">Mở bản đồ</Link></Button>
        <Button asChild variant="subtle"><Link to="/license">Ôn giấy phép lái xe</Link></Button>
      </div>
    </div>
  );
}
