import type { ReactNode } from "react";
import { BatteryCharging, Bike, CircleDot, CloudRain, Cog, Eye, Footprints, Hand, HardHat, Lightbulb, Link2, Timer, Users } from "lucide-react";

/** A small illustrated summary shown at the top of each lesson. Pure SVG/markup, no extra libraries. */
export function LessonVisual({ slug }: { slug: string }) {
  switch (slug) {
    case "di-bo-an-toan":
      return (
        <Steps
          title="Qua đường trong 4 bước"
          steps={[
            { icon: <Hand />, title: "Dừng lại", text: "Đứng trên vỉa hè hoặc sát mép đường." },
            { icon: <Eye />, title: "Trái – phải – trái", text: "Quan sát cả hai phía, rồi nhìn lại bên trái." },
            { icon: <Timer />, title: "Chờ an toàn", text: "Chỉ đi khi không có xe tới gần hoặc xe đã dừng hẳn." },
            { icon: <Footprints />, title: "Đi thẳng, đi đều", text: "Không chạy, không quay lại giữa đường." },
          ]}
        />
      );
    case "xe-dap-an-toan":
      return (
        <Steps
          title="Kiểm tra xe trước khi đi"
          steps={[
            { icon: <CircleDot />, title: "Phanh", text: "Bóp phanh, xe phải dừng chắc chắn." },
            { icon: <Bike />, title: "Lốp", text: "Lốp đủ hơi, không nứt, không mòn." },
            { icon: <Link2 />, title: "Xích", text: "Xích không lỏng, không bị trượt." },
            { icon: <Users />, title: "Tối đa 2 xe", text: "Chỉ đi song song tối đa hai xe; đường đông đi hàng một." },
          ]}
        />
      );
    case "mu-bao-hiem":
      return (
        <Steps
          title="Đội mũ đúng cách — 3 bước"
          steps={[
            { icon: <HardHat />, title: "Đội ngay ngắn", text: "Vành trước cách lông mày khoảng hai ngón tay." },
            { icon: <Cog />, title: "Chỉnh quai chữ V", text: "Hai dây quai ôm dưới tai thành hình chữ V." },
            { icon: <Hand />, title: "Cài khóa vừa khít", text: "Luồn vừa một đến hai ngón tay dưới cằm." },
          ]}
        />
      );
    case "bien-bao-co-ban":
      return <SignGroups />;
    case "nut-giao-va-den-tin-hieu":
      return <TrafficLight />;
    case "diem-mu-xe-lon":
      return <BlindSpot />;
    case "xe-dap-dien-va-xe-may-dien":
      return (
        <Steps
          title="Xe điện an toàn trước – trong – sau chuyến đi"
          steps={[
            { icon: <Bike />, title: "Kiểm tra", text: "Phanh, lốp, đèn và mũ bảo hiểm đều sẵn sàng." },
            { icon: <Eye />, title: "Quan sát", text: "Đi đúng phần đường, giảm tốc trước ngõ giao." },
            { icon: <Hand />, title: "Không phân tâm", text: "Dừng ở nơi an toàn mới dùng điện thoại." },
            { icon: <BatteryCharging />, title: "Sạc đúng cách", text: "Bộ sạc phù hợp, nơi khô thoáng, xa vật dễ cháy." },
          ]}
        />
      );
    case "duong-mua-va-tam-nhin-han-che":
      return (
        <Steps
          title="Ba điều chỉnh khi tầm nhìn hạn chế"
          steps={[
            { icon: <CloudRain />, title: "Đi chậm hơn", text: "Quan sát sớm và xử lý chướng ngại vật kịp lúc." },
            { icon: <Timer />, title: "Giữ khoảng cách", text: "Mặt đường ướt khiến quãng đường phanh dài hơn." },
            { icon: <Lightbulb />, title: "Dễ được nhìn thấy", text: "Dùng đèn phù hợp, áo sáng màu và vật phản quang." },
          ]}
        />
      );
    default:
      return null;
  }
}

function Frame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <figure className="panel corner-ticks mt-6 p-5">
      <figcaption className="label-mono text-primary">{title}</figcaption>
      <div className="mt-4">{children}</div>
    </figure>
  );
}

function Steps({ title, steps }: { title: string; steps: { icon: ReactNode; title: string; text: string }[] }) {
  return (
    <Frame title={title}>
      <ol className={`grid gap-3 sm:grid-cols-2 ${steps.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
        {steps.map((s, i) => (
          <li key={s.title} className="rounded-md border border-border bg-background/40 p-4">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-md bg-primary/10 text-primary [&_svg]:h-4 [&_svg]:w-4">{s.icon}</span>
              <span className="font-mono text-xs text-muted-foreground">BƯỚC {i + 1}</span>
            </div>
            <p className="mt-3 font-semibold">{s.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
          </li>
        ))}
      </ol>
    </Frame>
  );
}

function SignGroups() {
  const items: { label: string; meaning: string; shape: ReactNode }[] = [
    {
      label: "Biển báo cấm",
      meaning: "Không được làm",
      shape: <circle cx="30" cy="30" r="24" fill="var(--foreground)" stroke="var(--destructive)" strokeWidth="7" />,
    },
    {
      label: "Nguy hiểm, cảnh báo",
      meaning: "Phía trước có nguy hiểm",
      shape: (
        <>
          <path d="M30 6 L55 52 H5 Z" fill="var(--warning)" stroke="var(--destructive)" strokeWidth="5" strokeLinejoin="round" />
          <path d="M30 22 V38 M30 44 V45" stroke="var(--background)" strokeWidth="4" strokeLinecap="round" />
        </>
      ),
    },
    {
      label: "Biển hiệu lệnh",
      meaning: "Phải làm theo",
      shape: (
        <>
          <circle cx="30" cy="30" r="25" fill="var(--secondary)" />
          <path d="M30 44 V18 M21 27 L30 18 L39 27" stroke="var(--foreground)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ),
    },
    {
      label: "Biển chỉ dẫn",
      meaning: "Thông tin, hướng đi",
      shape: (
        <>
          <rect x="6" y="6" width="48" height="48" rx="4" fill="var(--secondary)" />
          <text x="30" y="40" textAnchor="middle" fontSize="28" fontWeight="700" fill="var(--foreground)">P</text>
        </>
      ),
    },
    {
      label: "Dừng lại (STOP)",
      meaning: "Dừng hẳn rồi mới đi",
      shape: (
        <>
          <path d="M20 4 H40 L56 20 V40 L40 56 H20 L4 40 V20 Z" fill="var(--destructive)" />
          <text x="30" y="35" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--foreground)">STOP</text>
        </>
      ),
    },
  ];
  return (
    <Frame title="Nhận biết qua hình dạng và màu sắc">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((it) => (
          <li key={it.label} className="flex flex-col items-center rounded-md border border-border bg-background/40 p-3 text-center">
            <svg viewBox="0 0 60 60" className="h-14 w-14" aria-hidden="true">{it.shape}</svg>
            <p className="mt-2 text-sm font-semibold">{it.label}</p>
            <p className="text-xs text-muted-foreground">{it.meaning}</p>
          </li>
        ))}
      </ul>
    </Frame>
  );
}

function TrafficLight() {
  const lights = [
    { color: "--destructive", name: "Đèn đỏ", text: "Cấm đi — dừng trước vạch dừng." },
    { color: "--warning", name: "Đèn vàng", text: "Phải dừng trước vạch, trừ khi đã đi quá vạch. Nhấp nháy: đi chậm, nhường đường." },
    { color: "--success", name: "Đèn xanh", text: "Được đi, vẫn quan sát người đi bộ và xe rẽ." },
  ];
  return (
    <Frame title="Đèn tín hiệu và thứ tự ưu tiên">
      <div className="grid gap-6 md:grid-cols-[auto_1fr] md:items-center">
        <div className="mx-auto flex w-20 flex-col gap-3 rounded-xl border border-border bg-background p-3">
          {lights.map((l) => (
            <span key={l.name} className="aspect-square rounded-full" style={{ background: `var(${l.color})`, boxShadow: `0 0 18px var(${l.color})` }} />
          ))}
        </div>
        <div className="space-y-3">
          {lights.map((l) => (
            <div key={l.name} className="flex gap-3">
              <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: `var(${l.color})` }} />
              <p className="text-sm"><span className="font-semibold">{l.name}:</span> <span className="text-muted-foreground">{l.text}</span></p>
            </div>
          ))}
          <div className="rounded-md border border-border bg-background/40 p-3">
            <p className="label-mono">Khi có nhiều hiệu lệnh cùng lúc, làm theo thứ tự</p>
            <ol className="mt-2 flex flex-wrap items-center gap-2 text-sm">
              {["Người điều khiển giao thông", "Đèn tín hiệu", "Biển báo", "Vạch kẻ đường"].map((x, i) => (
                <li key={x} className="flex items-center gap-2">
                  {i > 0 && <span className="text-primary">→</span>}
                  <span className="rounded bg-primary/10 px-2 py-1">{i + 1}. {x}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </Frame>
  );
}

function BlindSpot() {
  return (
    <Frame title="Sơ đồ điểm mù quanh xe tải (nhìn từ trên xuống)">
      <div className="grid gap-6 md:grid-cols-[260px_1fr] md:items-center">
        <svg viewBox="0 0 220 300" className="mx-auto w-full max-w-[240px]" role="img" aria-label="Xe tải hướng lên trên, các vùng điểm mù tô đỏ ở phía trước, bên phải, bên trái sát cabin và phía sau">
          {/* road */}
          <rect x="0" y="0" width="220" height="300" fill="var(--background)" />
          <path d="M110 0 V300" stroke="var(--muted-foreground)" strokeDasharray="10 10" strokeOpacity="0.4" />
          {/* blind zones */}
          <g fill="var(--destructive)" fillOpacity="0.28" stroke="var(--destructive)" strokeOpacity="0.7">
            <rect x="70" y="30" width="80" height="40" rx="4" />
            <path d="M150 85 L215 70 L215 270 L150 250 Z" />
            <path d="M70 85 L35 90 L35 140 L70 135 Z" />
            <rect x="70" y="252" width="80" height="40" rx="4" />
          </g>
          {/* truck */}
          <rect x="78" y="72" width="64" height="40" rx="6" fill="var(--secondary)" />
          <rect x="74" y="114" width="72" height="136" rx="4" fill="var(--surface-2)" stroke="var(--primary)" strokeOpacity="0.6" />
          <rect x="86" y="78" width="48" height="12" rx="2" fill="var(--background)" fillOpacity="0.6" />
          <text x="110" y="185" textAnchor="middle" fontSize="12" fill="var(--muted-foreground)" fontFamily="monospace">XE TẢI</text>
          <g fontSize="11" fontWeight="600" fill="var(--foreground)" textAnchor="middle">
            <text x="110" y="55">1</text>
            <text x="185" y="170">2</text>
            <text x="52" y="118">3</text>
            <text x="110" y="276">4</text>
          </g>
        </svg>
        <ol className="space-y-3 text-sm">
          <li><span className="font-semibold">1. Trước đầu xe:</span> <span className="text-muted-foreground">cabin cao che mất người đứng sát đầu xe.</span></li>
          <li><span className="font-semibold">2. Bên phải thân xe — nguy hiểm nhất:</span> <span className="text-muted-foreground">khi xe rẽ phải, bánh sau đi vào phía trong.</span></li>
          <li><span className="font-semibold">3. Bên trái, sát cabin.</span></li>
          <li><span className="font-semibold">4. Phía sau đuôi xe.</span></li>
          <li className="rounded-md border border-success/30 bg-success/10 p-3 text-success">Nếu em nhìn thấy gương chiếu hậu của tài xế, tài xế mới có thể nhìn thấy em.</li>
        </ol>
      </div>
    </Frame>
  );
}
