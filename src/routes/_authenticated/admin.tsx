import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { EmptyState, ErrorState, LoadingScreen, PageHeader } from "@/components/common/states";
import { HazardPhoto } from "@/components/map/HazardPhoto";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HAZARD_CATEGORIES } from "@/data/nhanha";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Quản trị — Nhân Hà 3D Trafficverse" },
      { name: "description", content: "Duyệt báo cáo và ảnh điểm nguy hiểm giao thông tại Nhân Hà." },
      { property: "og:title", content: "Quản trị báo cáo giao thông Nhân Hà" },
      { property: "og:description", content: "Xem ảnh và duyệt báo cáo điểm nguy hiểm giao thông tại Nhân Hà." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { isAdmin, loading } = useAuth();
  const qc = useQueryClient();
  const reports = useQuery({
    queryKey: ["admin", "reports"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase.from("hazard_reports").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const review = useMutation({
    mutationFn: async (v: { id: string; status: "approved" | "rejected" }) => {
      const { error } = await supabase.from("hazard_reports")
        .update({ status: v.status, reviewed_at: new Date().toISOString() }).eq("id", v.id);
      if (error) throw error;
      return v.status;
    },
    onSuccess: (status) => {
      toast.success(status === "approved" ? "Đã duyệt báo cáo" : "Đã từ chối báo cáo");
      void qc.invalidateQueries({ queryKey: ["admin", "reports"] });
      void qc.invalidateQueries({ queryKey: ["hazards"] });
    },
    onError: (error: Error) => toast.error("Không cập nhật được báo cáo", { description: error.message }),
  });

  if (loading) return <LoadingScreen />;
  if (!isAdmin) return <EmptyState className="m-10" title="Bạn không có quyền quản trị" />;

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10">
      <PageHeader
        eyebrow="Quản trị"
        title="Báo cáo điểm nguy hiểm"
        description="Đối chiếu mô tả và ảnh hiện trường trước khi cho phép báo cáo hiển thị công khai trên bản đồ."
      />
      {reports.isLoading ? <LoadingScreen /> : reports.isError ? (
        <ErrorState className="mt-6" message={reports.error.message} onRetry={() => void reports.refetch()} />
      ) : (reports.data ?? []).length === 0 ? (
        <EmptyState className="mt-6" title="Chưa có báo cáo nào" />
      ) : (
        <ul className="mt-6 space-y-4">
          {reports.data!.map((r) => (
            <li key={r.id} className="panel p-4 md:p-5">
              <div className={r.photo_path ? "grid gap-5 md:grid-cols-[minmax(0,1fr)_280px]" : ""}>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={r.status === "approved" ? "success" : r.status === "pending" ? "warning" : "danger"}>
                      {r.status === "approved" ? "Đã duyệt" : r.status === "pending" ? "Chờ duyệt" : "Từ chối"}
                    </Badge>
                    <Badge variant="muted">{HAZARD_CATEGORIES.find((category) => category.id === r.category)?.label ?? r.category}</Badge>
                    <span className="text-xs text-muted-foreground">
                      {new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short" }).format(new Date(r.created_at))}
                    </span>
                  </div>
                  <h2 className="mt-3 text-lg font-semibold">{r.title}</h2>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{r.description || "Người báo cáo không thêm mô tả."}</p>
                  <p className="mt-3 font-mono text-xs text-muted-foreground">{r.lat.toFixed(5)}, {r.lng.toFixed(5)}</p>
                  {!r.photo_path && <p className="mt-3 text-xs text-muted-foreground">Báo cáo này không có ảnh đính kèm.</p>}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button size="sm" variant="signal" disabled={review.isPending || r.status === "approved"} onClick={() => review.mutate({ id: r.id, status: "approved" })}>
                      {review.isPending && review.variables?.id === r.id && review.variables.status === "approved" ? "Đang duyệt…" : "Duyệt"}
                    </Button>
                    <Button size="sm" variant="ghost" disabled={review.isPending || r.status === "rejected"} onClick={() => review.mutate({ id: r.id, status: "rejected" })}>
                      {review.isPending && review.variables?.id === r.id && review.variables.status === "rejected" ? "Đang từ chối…" : "Từ chối"}
                    </Button>
                  </div>
                </div>
                {r.photo_path && <HazardPhoto path={r.photo_path} title={r.title} className="mt-0 self-start" />}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
