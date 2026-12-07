import { useMemo, useState } from "react";
import { Search } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ROAD_SIGNS, ROAD_SIGN_GROUP_LABELS, type RoadSignGroup } from "@/data/road-signs";
import { normalizeVi } from "@/lib/text";
import { cn } from "@/lib/utils";

const groups = Object.entries(ROAD_SIGN_GROUP_LABELS) as [RoadSignGroup, string][];

export function OfficialSignLibrary() {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<RoadSignGroup | "all">("all");
  const [expanded, setExpanded] = useState(false);
  const filtered = useMemo(() => {
    const needle = normalizeVi(query);
    return ROAD_SIGNS.filter((sign) => {
      if (group !== "all" && sign.group !== group) return false;
      return !needle || normalizeVi(`${sign.code} ${sign.name}`).includes(needle);
    });
  }, [group, query]);
  const visible = expanded || query || group !== "all" ? filtered : filtered.slice(0, 24);

  return (
    <section className="panel space-y-5 p-5" aria-labelledby="official-signs-title">
      <div>
        <p className="label-mono text-primary">Thư viện hình từ QCVN 41:2024/BGTVT</p>
        <h3 id="official-signs-title" className="mt-1 text-xl font-semibold">Tra cứu {ROAD_SIGNS.length} hình biển báo</h3>
        <p className="mt-1 text-sm text-muted-foreground">Tìm theo số hiệu hoặc tên biển. Hình được trích từ tài liệu quy chuẩn, không phải hình tự vẽ.</p>
      </div>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={query} onChange={(event) => setQuery(event.target.value)} className="pl-9" placeholder="Ví dụ: P.102, trẻ em, cấm rẽ trái…" aria-label="Tìm biển báo" />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" variant={group === "all" ? "signal" : "subtle"} onClick={() => setGroup("all")}>Tất cả</Button>
        {groups.map(([id, label]) => (
          <Button key={id} type="button" size="sm" variant={group === id ? "signal" : "subtle"} onClick={() => setGroup(id)}>{label}</Button>
        ))}
      </div>
      <p className="text-sm text-muted-foreground" role="status">Hiển thị {visible.length}/{filtered.length} hình phù hợp.</p>
      {visible.length ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {visible.map((sign) => (
            <li key={sign.id} className={cn("flex min-w-0 flex-col rounded-md border border-border bg-background/40 p-3 text-center")}>
              <div className="grid h-32 place-items-center overflow-hidden rounded-md bg-surface-2 p-2">
                <img src={sign.image} alt={`Biển ${sign.code}: ${sign.name}`} className="max-h-full max-w-full object-contain" loading="lazy" />
              </div>
              <Badge variant="muted" className="mx-auto mt-3">{sign.code}</Badge>
              <p className="mt-2 text-sm font-semibold leading-tight">{sign.name}</p>
              <p className="mt-1 text-xs text-muted-foreground">{ROAD_SIGN_GROUP_LABELS[sign.group]} · trang {sign.page}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-md border border-border p-6 text-center text-sm text-muted-foreground">Không có biển phù hợp. Hãy thử từ khóa khác.</p>
      )}
      {!query && group === "all" && filtered.length > 24 && (
        <Button type="button" variant="subtle" className="w-full" onClick={() => setExpanded((value) => !value)}>
          {expanded ? "Thu gọn thư viện" : `Xem tất cả ${filtered.length} hình`}
        </Button>
      )}
      <p className="text-xs text-muted-foreground">Thư viện gồm các hình đã trích xuất và đối chiếu từ quy chuẩn. Khi học thi, cần xem thêm phần ý nghĩa và cách sử dụng trong QCVN 41:2024/BGTVT.</p>
    </section>
  );
}
