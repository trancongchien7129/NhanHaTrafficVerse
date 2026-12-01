import { useState } from "react";
import { cn } from "@/lib/utils";

/** Inline real-world view of a place: Google Street View (where coverage exists) or a close satellite view. */
export function PlacePhoto({ lat, lon, name }: { lat: number; lon: number; name: string }) {
  const [tab, setTab] = useState<"street" | "sat">("street");
  const src =
    tab === "street"
      ? `https://www.google.com/maps?layer=c&cbll=${lat},${lon}&cbp=11,0,0,0,0&output=svembed`
      : `https://maps.google.com/maps?q=${lat},${lon}&t=k&z=19&output=embed`;
  return (
    <div className="mt-5">
      <div className="flex items-center justify-between gap-2">
        <p className="label-mono text-primary">Hình ảnh thực tế</p>
        <div className="flex gap-1 text-xs">
          {([["street", "Đường phố"], ["sat", "Vệ tinh"]] as const).map(([k, l]) => (
            <button key={k} type="button" onClick={() => setTab(k)}
              className={cn("rounded px-2 py-1", tab === k ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground")}>
              {l}
            </button>
          ))}
        </div>
      </div>
      <iframe key={src} title={`Hình ảnh thực tế: ${name}`} src={src} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
        className="mt-2 aspect-[4/3] w-full rounded-md border border-border bg-background" allowFullScreen />
      <p className="mt-1 text-[11px] text-muted-foreground">
        Ảnh từ Google Maps. Nếu khung "Đường phố" trống, nơi này chưa có ảnh Street View — chọn "Vệ tinh".
      </p>
    </div>
  );
}
