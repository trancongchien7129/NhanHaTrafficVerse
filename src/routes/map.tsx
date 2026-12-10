import { HazardPhoto } from "@/components/map/HazardPhoto";
import { PlacePhoto } from "@/components/map/PlacePhoto";
import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  Camera,
  Crosshair,
  ExternalLink,
  Flag,
  Layers,
  ListFilter,
  LocateFixed,
  MapPin,
  Search,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { DataTiers, TierTag } from "@/components/common/DataTiers";
import { CATEGORY_SVG } from "@/components/map/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  AREAS,
  CATEGORIES,
  HAZARD_CATEGORIES,
  NHAN_HA_CENTER,
  ALL_POIS,
  OSM,
  RISK_LABEL,
  ROAD_CLASS_LABEL,
  junctionBaseName,
  junctionRisk,
  nearestPoi,
  namedRoads,
  roadLengthKm,
  type AreaId,
  type CategoryId,
  type LatLng,
} from "@/data/nhanha";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { resolveColor } from "@/lib/css-var";
import { createHazardPhotoPath, HAZARD_PHOTO_ACCEPT, HAZARD_PHOTO_BUCKET, hazardPhotoError } from "@/lib/hazard-photos";
import { visibleHazardsQuery, type HazardReport } from "@/lib/hazards";
import type { MapController } from "@/lib/map/provider";
import { normalizeVi } from "@/lib/text";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/map")({
  validateSearch: (s: Record<string, unknown>): { q?: string } =>
    typeof s["q"] === "string" ? { q: s["q"] } : {},
  head: () => ({
    meta: [
      { title: "Bản đồ số Nhân Hà — Nhân Hà 3D Trafficverse" },
      { name: "description", content: "Bản đồ tương tác xã Nhân Hà: trường học, chợ, trụ sở, tuyến đường, nút giao và điểm cần chú ý về an toàn giao thông." },
      { property: "og:title", content: "Bản đồ số Nhân Hà" },
      { property: "og:description", content: "Khám phá trường học, tuyến đường và nút giao của xã Nhân Hà trên bản đồ tương tác." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MapPage,
});

type Feature = {
  id: string;
  kind: "poi" | "junction" | "road" | "hazard";
  name: string;
  category: CategoryId | "hazard";
  position: LatLng;
  area: AreaId | null;
  data: Record<string, unknown>;
};

/** Lesson that teaches the skills most needed around each kind of place. */
const RELATED_LESSON: Partial<Record<CategoryId | "hazard", { slug: string; label: string }>> = {
  school: { slug: "di-bo-an-toan", label: "Đi bộ và qua đường an toàn" },
  junction: { slug: "nut-giao-va-den-tin-hieu", label: "Nút giao và đèn tín hiệu" },
  road: { slug: "diem-mu-xe-lon", label: "Điểm mù của xe tải, xe khách" },
  market: { slug: "di-bo-an-toan", label: "Đi bộ và qua đường an toàn" },
  residential: { slug: "xe-dap-an-toan", label: "Đi xe đạp an toàn" },
  public: { slug: "bien-bao-co-ban", label: "Nhận biết biển báo đường bộ" },
  hazard: { slug: "nut-giao-va-den-tin-hieu", label: "Nút giao và đèn tín hiệu" },
};

const SAFETY_TIPS: Record<CategoryId | "hazard", string[]> = {
  school: [
    "Giờ tan trường mật độ học sinh rất cao: giảm tốc độ, sẵn sàng dừng.",
    "Phụ huynh đón con nên dừng xe sát lề, không dừng giữa lòng đường.",
    "Học sinh đi bộ qua đường cần quan sát hai phía và đi theo nhóm.",
  ],
  market: [
    "Xe dừng đỗ, người mua bán lấn ra lòng đường: đi chậm, quan sát xe lùi.",
    "Không dừng xe mua hàng giữa đường.",
  ],
  admin: ["Khu vực có nhiều người ra vào: chú ý xe chuyển hướng vào cổng."],
  road: [
    "Đi đúng phần đường, làn đường; không dàn hàng ngang.",
    "Quốc lộ có xe tải, xe khách: giữ khoảng cách, tránh điểm mù.",
  ],
  junction: [
    "Giảm tốc độ khi tới gần nút giao, quan sát cả bên trái và bên phải.",
    "Nơi không có đèn tín hiệu: nhường đường cho xe đi đến từ bên phải.",
    "Bật xi nhan trước khi chuyển hướng ít nhất vài giây.",
  ],
  residential: [
    "Đường thôn hẹp, trẻ nhỏ có thể chạy ra bất ngờ: đi chậm, bấm còi nhẹ ở khúc cua khuất.",
  ],
  public: ["Chú ý xe ra vào và người đi bộ quanh khu vực."],
  hazard: ["Đây là điểm được cộng đồng báo cáo. Hãy đặc biệt cẩn thận khi đi qua."],
};

function MapPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const mapEl = useRef<HTMLDivElement>(null);
  const ctrl = useRef<MapController | null>(null);
  const [ready, setReady] = useState(false);
  const search = Route.useSearch();
  const [query, setQuery] = useState(search.q ?? "");
  const [cats, setCats] = useState<Set<CategoryId>>(() => new Set(Object.keys(CATEGORIES) as CategoryId[]));
  const [area, setArea] = useState<AreaId | "all">("all");
  const [layers, setLayers] = useState<LayerState>({ boundary: true, local: true, hazards: true, light: false, satellite: false, labels: true });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [reportMode, setReportMode] = useState(false);
  const [draft, setDraft] = useState<LatLng | null>(null);

  const hazardsQ = useQuery(visibleHazardsQuery(user?.id ?? null));

  const features = useMemo<Feature[]>(() => {
    const out: Feature[] = [];
    for (const p of ALL_POIS) {
      out.push({ id: p.id, kind: "poi", name: p.name, category: p.category, position: [p.lat, p.lon], area: p.area, data: { ...p } });
    }
    OSM.intersections.forEach((j, i) => {
      const pos: LatLng = [j.lat, j.lon];
      const s1 = nearestPoi(pos, "school", 400);
      const m1 = nearestPoi(pos, "market", 400);
      const risk = junctionRisk(j, {
        school: s1 ? { name: s1.poi.name, m: s1.m } : null,
        market: m1 ? { name: m1.poi.name, m: m1.m } : null,
      });
      // Red = joins a national/provincial road or scores high attention.
      const major = j.topClass === "primary" || j.topClass === "trunk" || j.topClass === "secondary";
      out.push({
        id: `junction/${i}`,
        kind: "junction",
        name: junctionBaseName(j),
        category: "junction",
        position: pos,
        area: null,
        data: { roads: j.roads, arms: j.arms, risk, major: major || risk.level === "high" },
      });
    });
    for (const r of namedRoads()) {
      const first = r.segments[0]!;
      const mid = first.coords[Math.floor(first.coords.length / 2)] ?? first.coords[0]!;
      out.push({ id: `road/${r.name}`, kind: "road", name: r.name, category: "road", position: mid, area: null, data: { ref: r.ref, class: r.class, km: roadLengthKm(r.segments), segments: r.segments.length } });
    }
    for (const h of hazardsQ.data ?? []) {
      out.push({ id: `hazard/${h.id}`, kind: "hazard", name: h.title, category: "hazard", position: [h.lat, h.lng], area: null, data: { ...h } });
    }
    return out;
  }, [hazardsQ.data]);

  const visible = useMemo(() => {
    const q = normalizeVi(query);
    return features.filter((f) => {
      if (f.kind === "hazard") {
        if (!layers.hazards) return false;
      } else if (!cats.has(f.category as CategoryId)) return false;
      if (area !== "all" && f.area !== area) return false;
      if (q) {
        const label = f.category === "hazard" ? "diem nguy hiem bao cao" : normalizeVi(CATEGORIES[f.category].label);
        const ref = typeof f.data["ref"] === "string" ? normalizeVi(f.data["ref"]) : "";
        const hay = `${normalizeVi(f.name)} ${label} ${f.area ? normalizeVi(f.area) : ""} ${ref}`;
        if (!q.split(/\s+/).every((w) => hay.includes(w))) return false;
      }
      return true;
    });
  }, [features, query, cats, area, layers.hazards]);

  const selected = features.find((f) => f.id === selectedId) ?? null;

  // init map (browser only)
  useEffect(() => {
    let disposed = false;
    (async () => {
      const { createLeafletMap } = await import("@/lib/map/leaflet-provider");
      if (disposed || !mapEl.current) return;
      ctrl.current = await createLeafletMap(mapEl.current, { center: NHAN_HA_CENTER, zoom: 14 });
      ctrl.current.fitBounds(OSM.boundary);
      setReady(true);
    })();
    return () => {
      disposed = true;
      ctrl.current?.destroy();
      ctrl.current = null;
    };
  }, []);

  // base layers
  useEffect(() => {
    const c = ctrl.current;
    if (!ready || !c) return;
    c.setBaseStyle(layers.satellite ? "satellite" : layers.light ? "light" : "dark");
    if (layers.boundary) {
      c.setLayer("boundary", { polygons: [{ id: "b", path: OSM.boundary, color: resolveColor("--primary"), fillOpacity: 0.04 }] });
    } else c.clearLayer("boundary");
  }, [ready, layers.boundary, layers.light, layers.satellite]);

  // roads + markers
  useEffect(() => {
    const c = ctrl.current;
    if (!ready || !c) return;
    const roadColor = resolveColor("--cat-road");
    const activeColor = resolveColor("--primary");
    const showRoads = cats.has("road") && area === "all";
    const selRoad = selected?.kind === "road" ? selected.name : null;
    const roadWeight = (cls: string) => (cls === "primary" || cls === "trunk" ? 5 : cls === "secondary" ? 4 : 3);
    // Draw order: local roads, then a dark casing, then major roads, so main routes stand out.
    if (layers.local) {
      c.setLayer("local", {
        polylines: OSM.localRoads.map((p, i) => ({ id: `l${i}`, path: p, color: resolveColor("--muted-foreground"), weight: 1.4, opacity: 0.45 })),
      });
    } else c.clearLayer("local");
    c.setLayer("roads-casing", {
      polylines: showRoads
        ? OSM.majorRoads.map((r) => ({
            id: `casing/${r.id}`,
            path: r.coords,
            color: resolveColor("--background"),
            weight: roadWeight(r.class) + (r.name && r.name === selRoad ? 7 : 3),
            opacity: 0.85,
          }))
        : [],
    });
    c.setLayer(
      "roads",
      {
        polylines: showRoads
          ? OSM.majorRoads.map((r) => ({
              id: r.name ? `road/${r.name}` : `road-unnamed/${r.id}`,
              path: r.coords,
              color: r.name && r.name === selRoad ? activeColor : roadColor,
              weight: roadWeight(r.class) + (r.name && r.name === selRoad ? 3 : 0),
              opacity: r.name ? 0.95 : 0.6,
            }))
          : [],
      },
      { onClick: (id) => id.startsWith("road/") && select(id) },
    );
    const colors = Object.fromEntries(
      [...(Object.keys(CATEGORIES) as CategoryId[]), "hazard" as const].map((k) => [k, resolveColor(k === "hazard" ? "--cat-hazard" : CATEGORIES[k].colorVar)]),
    );
    c.setLayer(
      "markers",
      {
        markers: visible
          .filter((f) => f.kind !== "road")
          .map((f) => ({
            id: f.id,
            position: f.position,
            color:
              f.kind === "hazard" && (f.data as HazardReport).status !== "approved"
                ? resolveColor("--warning")
                : f.kind === "junction" && f.data["major"]
                  ? resolveColor("--destructive")
                  : (colors[f.category] ?? ""),
            iconSvg: CATEGORY_SVG[f.category],
            title: f.name,
            active: f.id === selectedId,
            ...(layers.labels && (f.kind === "poi" || (f.kind === "junction" && f.data["major"] && (f.data["roads"] as string[]).length > 0))
              ? { label: f.name }
              : {}),
          })),
      },
      { onClick: select },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, visible, selectedId, cats, area, layers.local, layers.labels]);

  // report click handler
  useEffect(() => {
    ctrl.current?.onMapClick(reportMode ? (pos) => { setDraft(pos); setReportMode(false); } : null);
  }, [reportMode, ready]);

  function select(id: string) {
    setSelectedId(id);
    setPanelOpen(false);
    const f = features.find((x) => x.id === id);
    if (f) {
      if (f.kind === "road") {
        const seg = OSM.majorRoads.filter((r) => `road/${r.name}` === id).flatMap((r) => r.coords);
        if (seg.length) ctrl.current?.fitBounds(seg);
      } else ctrl.current?.flyTo(f.position, 16);
    }
  }

  function locate() {
    if (!("geolocation" in navigator)) {
      toast.error("Trình duyệt không hỗ trợ định vị.");
      return;
    }
    toast.message("Đang xin quyền truy cập vị trí…", { description: "Vị trí chỉ hiển thị trên máy của bạn, không được lưu lại." });
    navigator.geolocation.getCurrentPosition(
      (p) => ctrl.current?.showUserLocation([p.coords.latitude, p.coords.longitude], p.coords.accuracy),
      (err) => toast.error(err.code === 1 ? "Bạn đã từ chối quyền truy cập vị trí." : "Không xác định được vị trí."),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  function toggleCat(c: CategoryId) {
    setCats((prev) => {
      const n = new Set(prev);
      if (n.has(c)) n.delete(c);
      else n.add(c);
      return n;
    });
  }

  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const f of features) m[f.category] = (m[f.category] ?? 0) + 1;
    return m;
  }, [features]);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="space-y-4 border-b border-border p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && visible[0]) select(visible[0].id);
            }}
            placeholder="Tìm trường, chợ, tuyến đường, nút giao…"
            className="pl-9 pr-9"
            aria-label="Tìm địa điểm"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-2 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
              aria-label="Xóa tìm kiếm"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <div>
          <p className="label-mono mb-2 flex items-center gap-1.5"><ListFilter className="h-3 w-3" /> Danh mục</p>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(CATEGORIES) as CategoryId[]).map((c) => (
              <button
                key={c}
                onClick={() => toggleCat(c)}
                aria-pressed={cats.has(c)}
                className={cn(
                  "flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs transition-colors",
                  cats.has(c) ? "border-primary/40 bg-primary/10 text-foreground" : "border-border text-muted-foreground opacity-60",
                )}
              >
                <span className="h-2 w-2 rounded-full" style={{ background: `var(${CATEGORIES[c].colorVar})` }} />
                {CATEGORIES[c].label}
                <span className="font-mono text-[0.65rem] text-muted-foreground">{counts[c] ?? 0}</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="label-mono mb-2">Vùng địa phương cũ</p>
          <div className="grid grid-cols-4 gap-1 rounded-md border border-border p-1 text-xs">
            {(["all", ...AREAS.map((a) => a.id)] as const).map((a) => (
              <button
                key={a}
                onClick={() => setArea(a)}
                className={cn("rounded px-1.5 py-1.5", area === a ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}
              >
                {a === "all" ? "Tất cả" : a}
              </button>
            ))}
          </div>
          {area !== "all" && (
            <p className="mt-2 text-xs text-muted-foreground">{AREAS.find((a) => a.id === area)?.note}</p>
          )}
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        <p className="label-mono px-2 py-2">{visible.length} kết quả</p>
        {visible.length === 0 && (
          <div className="px-2 text-sm text-muted-foreground">
            <p>Không có địa điểm phù hợp với “{query || "bộ lọc hiện tại"}”.</p>
            <button
              type="button"
              className="mt-2 text-primary"
              onClick={() => {
                setQuery("");
                setArea("all");
                setCats(new Set(Object.keys(CATEGORIES) as CategoryId[]));
              }}
            >
              Xóa tìm kiếm và bộ lọc
            </button>
          </div>
        )}
        <ul className="space-y-0.5">
          {visible.map((f) => (
            <li key={f.id}>
              <button
                onClick={() => select(f.id)}
                className={cn(
                  "flex w-full items-start gap-2.5 rounded-md px-2 py-2 text-left text-sm hover:bg-accent",
                  selectedId === f.id && "bg-primary/10",
                )}
              >
                <span
                  className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ background: `var(${f.category === "hazard" ? "--cat-hazard" : CATEGORIES[f.category].colorVar})` }}
                />
                <span className="min-w-0">
                  <span className="block truncate">{f.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    {f.category === "hazard" ? "Điểm cộng đồng báo cáo" : CATEGORIES[f.category].label}
                    {f.area ? ` · ${f.area}` : ""}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="space-y-2 border-t border-border p-3">
        <p className="label-mono">Nguồn dữ liệu</p>
        <DataTiers compact />
        <p className="text-[0.68rem] text-muted-foreground">
          © OpenStreetMap contributors, tải ngày {OSM.fetchedAt.split("-").reverse().join("/")}. Bản đồ mang tính học tập, không phải dữ liệu chính thức.
        </p>
      </div>
    </div>
  );

  return (
    <div className="relative flex h-[calc(100dvh-4rem)] overflow-hidden">
      <aside className="hidden w-[340px] shrink-0 border-r border-border bg-sidebar lg:block">{sidebar}</aside>

      <div className="relative min-w-0 flex-1">
        <div ref={mapEl} className="absolute inset-0 isolate" aria-label="Bản đồ xã Nhân Hà" role="region" />
        {!ready && <div className="absolute inset-0 grid place-items-center bg-background"><p className="label-mono">Đang tải bản đồ…</p></div>}

        {/* top-left toolbar */}
        <div className="pointer-events-none absolute left-3 right-3 top-3 z-[500] flex flex-wrap items-start gap-2">
          <Button variant="glass" size="sm" className="pointer-events-auto lg:hidden" onClick={() => setPanelOpen(true)}>
            <ListFilter /> Tìm & lọc
          </Button>
          <LayerMenu layers={layers} setLayers={setLayers} />
          <Button variant="glass" size="sm" className="pointer-events-auto" onClick={locate}>
            <LocateFixed /> Vị trí của tôi
          </Button>
          {user ? (
            <Button
              variant={reportMode ? "signal" : "glass"}
              size="sm"
              className="pointer-events-auto"
              onClick={() => setReportMode((v) => !v)}
            >
              {reportMode ? <X /> : <Flag />} {reportMode ? "Hủy báo cáo" : "Báo điểm nguy hiểm"}
            </Button>
          ) : (
            <Button asChild variant="glass" size="sm" className="pointer-events-auto">
              <Link to="/login" search={{ redirect: "/map" }}>
                <Flag /> Đăng nhập để báo điểm nguy hiểm
              </Link>
            </Button>
          )}
        </div>
        {reportMode && (
          <div className="absolute left-1/2 top-16 z-[500] -translate-x-1/2 rounded-md glass-strong px-4 py-2 text-sm">
            <Crosshair className="mr-2 inline h-4 w-4 text-primary" /> Chạm vào bản đồ để chọn vị trí cần báo cáo
          </div>
        )}

        {selected && <DetailPanel feature={selected} onClose={() => setSelectedId(null)} />}
      </div>

      {/* mobile sidebar */}
      {panelOpen && (
        <div className="absolute inset-0 z-[600] flex lg:hidden">
          <div className="w-[88%] max-w-sm bg-sidebar shadow-2xl">
            <div className="flex items-center justify-between border-b border-border px-4 py-2">
              <p className="font-display font-semibold">Tìm & lọc</p>
              <Button variant="ghost" size="icon" onClick={() => setPanelOpen(false)} aria-label="Đóng"><X /></Button>
            </div>
            <div className="h-[calc(100%-3rem)]">{sidebar}</div>
          </div>
          <button className="flex-1 bg-background/50" aria-label="Đóng bảng lọc" onClick={() => setPanelOpen(false)} />
        </div>
      )}

      <ReportDialog
        position={draft}
        onClose={() => setDraft(null)}
        onSubmitted={() => {
          setDraft(null);
          void qc.invalidateQueries({ queryKey: ["hazards"] });
        }}
      />
    </div>
  );
}

type LayerState = { boundary: boolean; local: boolean; hazards: boolean; light: boolean; satellite: boolean; labels: boolean };

function LayerMenu({
  layers,
  setLayers,
}: {
  layers: LayerState;
  setLayers: React.Dispatch<React.SetStateAction<LayerState>>;
}) {
  const [open, setOpen] = useState(false);
  const items: { key: keyof typeof layers; label: string }[] = [
    { key: "boundary", label: "Ranh giới xã" },
    { key: "local", label: "Đường dân sinh" },
    { key: "hazards", label: "Điểm cộng đồng báo cáo" },
    { key: "satellite", label: "Ảnh vệ tinh" },
    { key: "labels", label: "Hiện tên địa điểm" },
    { key: "light", label: "Nền bản đồ sáng" },
  ];
  return (
    <div className="pointer-events-auto relative">
      <Button variant="glass" size="sm" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <Layers /> Lớp bản đồ
      </Button>
      {open && (
        <div className="absolute left-0 top-10 w-60 space-y-3 rounded-md glass-strong p-3">
          {items.map((i) => (
            <label key={i.key} className="flex items-center justify-between gap-3 text-sm">
              {i.label}
              <Switch checked={layers[i.key]} onCheckedChange={(v) => setLayers((l) => ({ ...l, [i.key]: v }))} />
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

function DetailPanel({ feature: f, onClose }: { feature: Feature; onClose: () => void }) {
  const catLabel = f.category === "hazard" ? "Điểm cộng đồng báo cáo" : CATEGORIES[f.category].label;
  const colorVar = f.category === "hazard" ? "--cat-hazard" : CATEGORIES[f.category].colorVar;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const d = f.data as any;
  const osmUrl = f.kind === "poi" && !f.id.startsWith("ref/") ? `https://www.openstreetmap.org/${f.id}` : null;
  const related = RELATED_LESSON[f.category];
  const tier = f.kind === "junction" ? "derived" : f.kind === "hazard" ? (d.status === "approved" ? "verified" : null) : "base";
  const sourceNote =
    f.kind === "junction"
      ? "Tính tự động từ giao điểm các tuyến đường trên OpenStreetMap."
      : f.kind === "hazard"
        ? d.status === "approved"
          ? "Người dùng báo cáo, quản trị viên đã kiểm tra và duyệt."
          : "Báo cáo của bạn, chưa được duyệt — chỉ bạn nhìn thấy."
        : "Lấy nguyên từ OpenStreetMap.";

  return (
    <aside className="absolute bottom-3 left-3 right-3 z-[550] max-h-[60%] overflow-y-auto rounded-lg glass-strong p-5 animate-rise md:bottom-auto md:left-auto md:top-16 md:w-[360px] md:max-h-[calc(100%-5rem)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs" style={{ color: `var(${colorVar})` }}>
            <MapPin className="h-3.5 w-3.5" /> {catLabel}
          </span>
          <h2 className="mt-1 text-xl font-semibold leading-tight">{f.name}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {tier ? <TierTag tier={tier} /> : <Badge variant="warning">Chờ duyệt</Badge>}
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} aria-label="Đóng chi tiết"><X /></Button>
      </div>

      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
        {f.kind === "poi" && (
          <>
            <dt className="text-muted-foreground">Vùng</dt>
            <dd>
              {f.area ?? "Toàn xã"}
              {d.areaBasis === "nearest" && <span className="block text-xs text-muted-foreground">Ước tính theo khu dân cư gần nhất</span>}
            </dd>
            {typeof (d.tags as Record<string, string> | undefined)?.["grades"] === "string" && (
              <>
                <dt className="text-muted-foreground">Khối lớp</dt>
                <dd>{String((d.tags as Record<string, string>)["grades"]).replace("-", " – ")}</dd>
              </>
            )}
            {(d.tags as Record<string, string>)?.["addr:street"] && (
              <>
                <dt className="text-muted-foreground">Địa chỉ</dt>
                <dd>{(d.tags as Record<string, string>)["addr:street"]}</dd>
              </>
            )}
          </>
        )}
        {f.kind === "road" && (
          <>
            <dt className="text-muted-foreground">Cấp đường</dt>
            <dd>{ROAD_CLASS_LABEL[d.class as string] ?? "—"} {d.ref ? <Badge variant="signal" className="ml-1">{String(d.ref)}</Badge> : null}</dd>
            <dt className="text-muted-foreground">Chiều dài trong xã</dt>
            <dd className="font-mono">≈ {(d.km as number).toFixed(1)} km</dd>
          </>
        )}
        {f.kind === "junction" && (
          <>
            <dt className="text-muted-foreground">Các tuyến</dt>
            <dd>{(d.roads as string[]).length ? (d.roads as string[]).join(", ") : "Đường liên thôn"}</dd>
            <dt className="text-muted-foreground">Mức chú ý</dt>
            <dd>
              {d.major ? <Badge variant="danger">{d.risk.level === "high" ? RISK_LABEL.high : "Nhập vào đường lớn"}</Badge> : <Badge variant="warning">{RISK_LABEL[d.risk.level as "medium"]}</Badge>}
              <ul className="mt-1 list-disc pl-4 text-xs text-muted-foreground">
                {(d.risk.reasons as string[]).map((r) => <li key={r}>{r}</li>)}
              </ul>
              <span className="text-xs text-muted-foreground">Ước tính theo đặc điểm bản đồ, không phải số liệu tai nạn.</span>
            </dd>
          </>
        )}
        {f.kind === "hazard" && (
          <>
            <dt className="text-muted-foreground">Loại</dt>
            <dd>{HAZARD_CATEGORIES.find((c) => c.id === d.category)?.label ?? String(d.category)}</dd>
            <dt className="text-muted-foreground">Trạng thái</dt>
            <dd>
              {d.status === "approved" ? <Badge variant="success">Đã xác minh</Badge> : d.status === "pending" ? <Badge variant="warning">Đang chờ duyệt</Badge> : <Badge variant="danger">Không được duyệt</Badge>}
            </dd>
            {d.description ? (
              <>
                <dt className="text-muted-foreground">Mô tả</dt>
                <dd>{String(d.description)}</dd>
              </>
            ) : null}
          </>
        )}
        <dt className="text-muted-foreground">Nguồn</dt>
        <dd className="text-xs text-muted-foreground">{sourceNote}</dd>
        <dt className="text-muted-foreground">Tọa độ</dt>
        <dd className="font-mono text-xs">{f.position[0].toFixed(5)}, {f.position[1].toFixed(5)}</dd>
      </dl>

      {f.kind === "hazard" && typeof d.photo_path === "string" ? (
        <HazardPhoto path={d.photo_path} title={f.name} />
      ) : (
        <PlacePhoto key={f.id} lat={f.position[0]} lon={f.position[1]} name={f.name} />
      )}
      <div className="mt-5 rounded-md border border-border bg-background/40 p-3">
        <p className="label-mono text-primary">Lưu ý an toàn khi đi qua</p>
        <ul className="mt-2 space-y-1.5 text-sm">
          {SAFETY_TIPS[f.category].map((t) => (
            <li key={t} className="flex gap-2"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-primary" />{t}</li>
          ))}
        </ul>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {related && (
          <Button asChild size="sm" variant="signal">
            <Link to="/learning/$slug" params={{ slug: related.slug }}><BookOpen /> Học bài: {related.label}</Link>
          </Button>
        )}
        <Button asChild size="sm" variant="subtle">
          <a href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${f.position[0]},${f.position[1]}`} target="_blank" rel="noreferrer">
            <ExternalLink /> Ảnh thực tế (Street View)
          </a>
        </Button>
        <Button asChild size="sm" variant="ghost">
          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(f.kind === "poi" ? f.name : `${f.position[0]},${f.position[1]}`)}`} target="_blank" rel="noreferrer">
            <ExternalLink /> Ảnh trên Google Maps
          </a>
        </Button>
        {osmUrl && (
          <Button asChild size="sm" variant="ghost">
            <a href={osmUrl} target="_blank" rel="noreferrer"><ExternalLink /> Xem trên OSM</a>
          </Button>
        )}
      </div>
    </aside>
  );
}

function ReportDialog({ position, onClose, onSubmitted }: { position: LatLng | null; onClose: () => void; onSubmitted: () => void }) {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>("crossing");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!photo) {
      setPhotoPreview(null);
      return;
    }
    const url = URL.createObjectURL(photo);
    setPhotoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const m = useMutation({
    mutationFn: async () => {
      if (!user || !position) throw new Error("Bạn cần đăng nhập.");
      let photoPath: string | null = null;
      if (photo) {
        const validationError = hazardPhotoError(photo);
        if (validationError) throw new Error(validationError);
        photoPath = createHazardPhotoPath(user.id, photo);
        const { error } = await supabase.storage.from(HAZARD_PHOTO_BUCKET).upload(photoPath, photo, {
          contentType: photo.type,
          upsert: false,
        });
        if (error) throw new Error("Không tải được ảnh. Hãy thử lại với ảnh JPG, PNG hoặc WebP không quá 5 MB.");
      }
      const { error } = await supabase.from("hazard_reports").insert({
        user_id: user.id,
        lat: position[0],
        lng: position[1],
        category,
        title: title.trim(),
        description: description.trim() || null,
        photo_path: photoPath,
      });
      if (error) {
        if (photoPath) await supabase.storage.from(HAZARD_PHOTO_BUCKET).remove([photoPath]);
        throw error;
      }
    },
    onSuccess: () => {
      toast.success("Đã gửi báo cáo", { description: photo ? "Ảnh và mô tả đã được gửi. Quản trị viên sẽ kiểm tra trước khi hiển thị công khai." : "Quản trị viên sẽ xem xét trước khi hiển thị công khai." });
      setTitle("");
      setDescription("");
      setPhoto(null);
      onSubmitted();
    },
    onError: (e: Error) => toast.error("Không gửi được báo cáo", { description: e.message }),
  });

  return (
    <Dialog open={!!position} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto border-border bg-surface">
        <DialogHeader>
          <DialogTitle>Báo điểm nguy hiểm</DialogTitle>
          <DialogDescription>
            Vị trí: <span className="font-mono">{position?.[0].toFixed(5)}, {position?.[1].toFixed(5)}</span>. Báo cáo sẽ hiển thị công khai sau khi được duyệt.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (title.trim().length < 3) {
              toast.error("Tiêu đề cần ít nhất 3 ký tự.");
              return;
            }
            m.mutate();
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="hz-title">Tiêu đề</Label>
            <Input id="hz-title" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="VD: Khúc cua khuất tầm nhìn gần cổng trường" />
          </div>
          <div className="space-y-1.5">
            <Label>Loại nguy cơ</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent className="z-[2000]">
                {HAZARD_CATEGORIES.map((c) => <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="hz-desc">Mô tả (không bắt buộc)</Label>
            <Textarea id="hz-desc" value={description} maxLength={1000} onChange={(e) => setDescription(e.target.value)} rows={3} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="hz-photo">Ảnh hiện trường (không bắt buộc)</Label>
            <Input
              id="hz-photo"
              type="file"
              accept={HAZARD_PHOTO_ACCEPT}
              disabled={m.isPending}
              className="h-auto cursor-pointer py-2 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-primary-foreground"
              onChange={(event) => {
                const file = event.currentTarget.files?.[0] ?? null;
                if (!file) {
                  setPhoto(null);
                  return;
                }
                const error = hazardPhotoError(file);
                if (error) {
                  toast.error("Ảnh chưa phù hợp", { description: error });
                  event.currentTarget.value = "";
                  setPhoto(null);
                  return;
                }
                setPhoto(file);
              }}
            />
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Camera className="h-3.5 w-3.5" /> JPG, PNG hoặc WebP, tối đa 5 MB. Không gửi ảnh chứa thông tin nhạy cảm.</p>
            {photoPreview && photo && (
              <div className="relative overflow-hidden rounded-md border border-border bg-surface-2">
                <img src={photoPreview} alt="Xem trước ảnh hiện trường sẽ gửi" className="h-40 w-full object-cover" />
                <div className="flex items-center justify-between gap-3 px-3 py-2 text-xs">
                  <span className="min-w-0 truncate">{photo.name}</span>
                  <Button type="button" variant="ghost" size="sm" disabled={m.isPending} onClick={() => setPhoto(null)}>Bỏ ảnh</Button>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" disabled={m.isPending} onClick={onClose}>Hủy</Button>
            <Button type="submit" variant="signal" disabled={m.isPending}>{m.isPending ? (photo ? "Đang tải ảnh và gửi…" : "Đang gửi…") : "Gửi báo cáo"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
