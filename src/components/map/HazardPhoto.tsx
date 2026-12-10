import { useQuery } from "@tanstack/react-query";
import { ExternalLink, ImageOff } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { HAZARD_PHOTO_BUCKET } from "@/lib/hazard-photos";
import { cn } from "@/lib/utils";

export function HazardPhoto({ path, title, className }: { path: string; title: string; className?: string }) {
  const photo = useQuery({
    queryKey: ["hazard-photo", path],
    queryFn: async () => {
      const { data, error } = await supabase.storage.from(HAZARD_PHOTO_BUCKET).createSignedUrl(path, 60 * 60);
      if (error) throw error;
      return data.signedUrl;
    },
    staleTime: 50 * 60 * 1000,
    retry: 1,
  });

  if (photo.isLoading) {
    return (
      <div className={cn("mt-4 grid h-40 place-items-center rounded-md border border-border bg-surface-2 text-sm text-muted-foreground", className)} role="status">
        Đang tải ảnh báo cáo…
      </div>
    );
  }

  if (photo.isError || !photo.data) {
    return (
      <div className={cn("mt-4 flex items-center gap-2 rounded-md border border-border bg-surface-2 p-4 text-sm text-muted-foreground", className)} role="alert">
        <ImageOff className="h-5 w-5 shrink-0" /> Không tải được ảnh báo cáo. Vui lòng thử lại sau.
      </div>
    );
  }

  return (
    <figure className={cn("mt-4 overflow-hidden rounded-md border border-border bg-surface-2", className)}>
      <a href={photo.data} target="_blank" rel="noreferrer" aria-label={`Mở ảnh lớn: ${title}`}>
        <img src={photo.data} alt={`Ảnh hiện trường do người dùng gửi: ${title}`} className="h-52 w-full object-cover transition-opacity hover:opacity-90" />
      </a>
      <figcaption className="flex items-center justify-between gap-3 px-3 py-2 text-xs text-muted-foreground">
        <span>Ảnh do người báo cáo cung cấp</span>
        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      </figcaption>
    </figure>
  );
}
