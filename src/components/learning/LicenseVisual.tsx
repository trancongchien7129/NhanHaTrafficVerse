import type { ReactNode } from "react";
import { LessonVisual } from "./LessonVisual";

/** Picture aids for the GPLX course. Signs use real-world sign colours so learners recognise them on the road. */
const RED = "#d7261e", BLUE = "#1f5fbf", YEL = "#f6c400", WH = "#ffffff", BK = "#111111";

type Sign = { code: string; name: string; meaning: string; art: ReactNode };

const prohibit = (inner: ReactNode, slash = false) => (
  <>
    <circle cx="50" cy="50" r="44" fill={WH} stroke={RED} strokeWidth="10" />
    {inner}
    {slash && <path d="M20 20 L80 80" stroke={RED} strokeWidth="8" />}
  </>
);
const mandatory = (inner: ReactNode) => (<><circle cx="50" cy="50" r="46" fill={BLUE} />{inner}</>);
const warning = (inner: ReactNode) => (
  <><path d="M50 8 L94 88 H6 Z" fill={YEL} stroke={RED} strokeWidth="7" strokeLinejoin="round" />{inner}</>
);
const guide = (inner: ReactNode) => (<><rect x="6" y="6" width="88" height="88" rx="8" fill={BLUE} />{inner}</>);
const arrow = (d: string, c = BK) => <path d={d} stroke={c} strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" />;

const GROUPS: { title: string; note: string; signs: Sign[] }[] = [
  {
    title: "Biển báo cấm — tròn, viền đỏ, nền trắng",
    note: "Báo điều KHÔNG được làm.",
    signs: [
      { code: "P.102", name: "Cấm đi ngược chiều", meaning: "Không được đi vào chiều này.", art: (<><circle cx="50" cy="50" r="46" fill={RED} /><rect x="20" y="42" width="60" height="16" fill={WH} /></>) },
      { code: "P.123a", name: "Cấm rẽ trái", meaning: "Không được rẽ trái.", art: prohibit(arrow("M62 78 V45 H34 M44 33 L32 45 L44 57"), true) },
      { code: "P.131a", name: "Cấm đỗ xe", meaning: "Được dừng, không được đỗ.", art: (<><circle cx="50" cy="50" r="44" fill={BLUE} stroke={RED} strokeWidth="10" /><path d="M22 22 L78 78" stroke={RED} strokeWidth="8" /></>) },
      { code: "P.130", name: "Cấm dừng và đỗ xe", meaning: "Không được dừng, không được đỗ.", art: (<><circle cx="50" cy="50" r="44" fill={BLUE} stroke={RED} strokeWidth="10" /><path d="M22 22 L78 78 M78 22 L22 78" stroke={RED} strokeWidth="8" /></>) },
      { code: "P.127", name: "Tốc độ tối đa 50", meaning: "Không chạy quá 50 km/h.", art: prohibit(<text x="50" y="63" textAnchor="middle" fontSize="38" fontWeight="800" fill={BK}>50</text>) },
      { code: "P.111a", name: "Cấm xe gắn máy", meaning: "Xe máy không được đi vào.", art: prohibit(<><circle cx="32" cy="62" r="9" fill="none" stroke={BK} strokeWidth="5" /><circle cx="68" cy="62" r="9" fill="none" stroke={BK} strokeWidth="5" /><path d="M32 62 L46 44 H60 L68 62 M46 44 L42 36" stroke={BK} strokeWidth="5" fill="none" /></>), },
    ],
  },
  {
    title: "Biển hiệu lệnh — tròn, nền xanh lam",
    note: "Báo điều BẮT BUỘC phải làm.",
    signs: [
      { code: "R.302a", name: "Hướng phải đi vòng sang phải", meaning: "Đi vòng qua chướng ngại bên phải.", art: mandatory(arrow("M35 30 L65 60 M65 40 V60 H45", WH)) },
      { code: "R.303", name: "Nơi giao nhau chạy theo vòng xuyến", meaning: "Đi theo vòng xuyến, ngược chiều kim đồng hồ.", art: mandatory(<><path d="M50 24 A26 26 0 1 1 26 50" stroke={WH} strokeWidth="7" fill="none" /><path d="M16 44 L26 56 L36 44" fill={WH} /></>) },
      { code: "R.301a", name: "Hướng đi thẳng", meaning: "Chỉ được đi thẳng.", art: mandatory(arrow("M50 80 V24 M34 40 L50 24 L66 40", WH)) },
      { code: "R.306", name: "Tốc độ tối thiểu 30", meaning: "Không chạy chậm hơn 30 km/h.", art: mandatory(<text x="50" y="63" textAnchor="middle" fontSize="38" fontWeight="800" fill={WH}>30</text>) },
    ],
  },
  {
    title: "Biển nguy hiểm, cảnh báo — tam giác, viền đỏ, nền vàng",
    note: "Báo trước NGUY HIỂM phía trước: giảm tốc, chú ý.",
    signs: [
      { code: "W.205a", name: "Đường giao nhau", meaning: "Sắp tới ngã tư, chú ý xe ngang.", art: warning(<path d="M50 34 V80 M30 60 H70" stroke={BK} strokeWidth="8" />) },
      { code: "W.208", name: "Giao nhau với đường ưu tiên", meaning: "Đường phía trước được ưu tiên: phải nhường.", art: warning(<><path d="M50 34 V80" stroke={BK} strokeWidth="10" /><path d="M32 62 H68" stroke={BK} strokeWidth="5" /></>) },
      { code: "W.225", name: "Trẻ em", meaning: "Gần trường học, khu vui chơi.", art: warning(<><circle cx="40" cy="44" r="5" fill={BK} /><circle cx="60" cy="48" r="5" fill={BK} /><path d="M40 50 V66 L34 78 M40 66 L46 78 M60 54 V68 L55 78 M60 68 L65 78 M40 56 L60 58" stroke={BK} strokeWidth="5" fill="none" strokeLinecap="round" /></>) },
      { code: "W.224", name: "Đường người đi bộ cắt ngang", meaning: "Có vạch qua đường phía trước.", art: warning(<><circle cx="50" cy="40" r="5" fill={BK} /><path d="M50 46 L48 62 L40 76 M48 62 L58 76 M42 54 L58 52" stroke={BK} strokeWidth="5" fill="none" strokeLinecap="round" /><path d="M26 82 H74" stroke={BK} strokeWidth="3" strokeDasharray="6 4" /></>) },
      { code: "W.201a", name: "Chỗ ngoặt nguy hiểm bên trái", meaning: "Đường cong gấp, giảm tốc.", art: warning(arrow("M56 80 V56 Q56 44 44 44 H38 M44 36 L36 44 L44 52")) },
      { code: "W.227", name: "Công trường", meaning: "Đang thi công, đi chậm.", art: warning(<><circle cx="44" cy="40" r="5" fill={BK} /><path d="M44 46 L48 64 L40 78 M48 64 L56 78 M46 52 L64 62 M60 64 L70 80" stroke={BK} strokeWidth="5" fill="none" strokeLinecap="round" /></>) },
    ],
  },
  {
    title: "Biển chỉ dẫn — vuông hoặc chữ nhật, nền xanh lam",
    note: "Cung cấp THÔNG TIN, hướng đi.",
    signs: [
      { code: "I.401", name: "Bắt đầu đường ưu tiên", meaning: "Bạn đang đi trên đường ưu tiên.", art: (<><rect x="20" y="20" width="60" height="60" transform="rotate(45 50 50)" fill={WH} /><rect x="32" y="32" width="36" height="36" transform="rotate(45 50 50)" fill={YEL} /></>) },
      { code: "I.408", name: "Nơi đỗ xe", meaning: "Được phép đỗ xe ở đây.", art: guide(<text x="50" y="70" textAnchor="middle" fontSize="56" fontWeight="800" fill={WH}>P</text>) },
      { code: "I.423b", name: "Đường người đi bộ sang ngang", meaning: "Vị trí vạch qua đường.", art: guide(<><path d="M18 18 H82 L50 82 Z" fill={WH} /><circle cx="50" cy="34" r="4" fill={BK} /><path d="M50 39 L48 52 L42 62 M48 52 L56 62" stroke={BK} strokeWidth="4" fill="none" /></>) },
      { code: "I.425", name: "Bệnh viện", meaning: "Gần bệnh viện, giữ trật tự.", art: guide(<><rect x="24" y="24" width="52" height="52" fill={WH} /><path d="M50 32 V68 M32 50 H68" stroke={RED} strokeWidth="10" /></>) },
    ],
  },
  {
    title: "Biển đặc biệt",
    note: "Phải dừng hẳn trước khi đi tiếp.",
    signs: [
      { code: "R.122", name: "Dừng lại (STOP)", meaning: "Dừng hẳn trước vạch, quan sát rồi mới đi.", art: (<><path d="M32 4 H68 L96 32 V68 L68 96 H32 L4 68 V32 Z" fill={RED} stroke={WH} strokeWidth="3" /><text x="50" y="60" textAnchor="middle" fontSize="26" fontWeight="800" fill={WH}>STOP</text></>) },
      { code: "W.245a", name: "Đi chậm", meaning: "Giảm tốc độ, đi chậm.", art: warning(<text x="50" y="74" textAnchor="middle" fontSize="16" fontWeight="800" fill={BK}>CHẬM</text>) },
    ],
  },
];

function SignCard({ s }: { s: Sign }) {
  return (
    <li className="flex flex-col items-center rounded-md border border-border bg-background/40 p-3 text-center">
      <div className="grid h-24 w-24 place-items-center rounded-md bg-white/5">
        <svg viewBox="0 0 100 100" className="h-20 w-20" role="img" aria-label={`Biển ${s.name}`}>{s.art}</svg>
      </div>
      <p className="mt-2 font-mono text-[11px] text-muted-foreground">{s.code}</p>
      <p className="text-sm font-semibold leading-tight">{s.name}</p>
      <p className="mt-1 text-xs text-muted-foreground">{s.meaning}</p>
    </li>
  );
}

function SignGallery() {
  return (
    <div className="space-y-5">
      {GROUPS.map((g) => (
        <figure key={g.title} className="panel p-5">
          <figcaption>
            <p className="label-mono text-primary">{g.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{g.note}</p>
          </figcaption>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {g.signs.map((s) => <SignCard key={s.code} s={s} />)}
          </ul>
        </figure>
      ))}
      <p className="text-xs text-muted-foreground">Hình minh hoạ đơn giản theo QCVN 41:2024/BGTVT, dùng để ôn tập; hình chính thức xem trong quy chuẩn.</p>
    </div>
  );
}

function Car({ x, y, rot, color, label }: { x: number; y: number; rot: number; color: string; label: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x="-10" y="-16" width="20" height="32" rx="4" fill={color} />
      <path d="M-6 -12 H6" stroke={WH} strokeWidth="2" />
      <text y="5" textAnchor="middle" fontSize="11" fontWeight="700" fill={WH} transform={`rotate(${-rot})`}>{label}</text>
    </g>
  );
}

function Junction() {
  return (
    <figure className="panel p-5">
      <figcaption className="label-mono text-primary">Ngã tư không đèn, không biển: nhường xe bên phải</figcaption>
      <div className="mt-4 grid gap-6 md:grid-cols-[260px_1fr] md:items-center">
        <svg viewBox="0 0 220 220" className="mx-auto w-full max-w-[240px]" role="img" aria-label="Xe A đến từ bên phải được đi trước xe của bạn">
          <rect width="220" height="220" fill="#2f6b3a" opacity="0.35" />
          <rect x="80" y="0" width="60" height="220" fill="#3a3f47" />
          <rect x="0" y="80" width="220" height="60" fill="#3a3f47" />
          <path d="M110 0 V78 M110 142 V220 M0 110 H78 M142 110 H220" stroke={WH} strokeDasharray="8 8" strokeOpacity="0.6" />
          <Car x={125} y={185} rot={0} color={BLUE} label="Bạn" />
          <Car x={185} y={95} rot={-90} color={RED} label="A" />
          <path d="M165 95 H110" stroke={YEL} strokeWidth="3" markerEnd="url(#ah)" />
          <defs><marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill={YEL} /></marker></defs>
        </svg>
        <ol className="space-y-2 text-sm">
          <li><span className="font-semibold">1. Xe ưu tiên</span> <span className="text-muted-foreground">(cứu thương, cứu hỏa, công an… có còi, đèn) luôn được đi trước.</span></li>
          <li><span className="font-semibold">2. Xe trên đường ưu tiên</span> <span className="text-muted-foreground">được đi trước xe từ đường nhánh.</span></li>
          <li><span className="font-semibold">3. Cùng cấp đường:</span> <span className="text-muted-foreground">nhường xe đến từ bên phải — trong hình, xe A đi trước.</span></li>
          <li><span className="font-semibold">4. Vòng xuyến:</span> <span className="text-muted-foreground">nhường xe đến từ bên trái (xe đã ở trong vòng).</span></li>
        </ol>
      </div>
    </figure>
  );
}

export function LicenseVisual({ chapterId }: { chapterId: string }) {
  switch (chapterId) {
    case "bien-bao": return <SignGallery />;
    case "luat-co-ban": return <LessonVisual slug="nut-giao-va-den-tin-hieu" />;
    case "nhuong-duong": return <Junction />;
    case "tinh-huong": return <LessonVisual slug="diem-mu-xe-lon" />;
    default: return null;
  }
}
