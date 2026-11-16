import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { EmptyState, LoadingScreen, PageHeader } from "@/components/common/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Quản trị — Nhân Hà 3D Trafficverse" },
      { name: "description", content: "Duyệt báo cáo điểm nguy hiểm." },
      { property: "og:title", content: "Quản trị" },
      { property: "og:description", content: "Duyệt báo cáo điểm nguy hiểm." },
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
    },
    onSuccess: () => void qc.invalidateQueries(),
  });

  if (loading) return <LoadingScreen />;
  if (!isAdmin) return <EmptyState className="m-10" title="Bạn không có quyền quản trị" />;

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10">
      <PageHeader eyebrow="Quản trị" title="Báo cáo điểm nguy hiểm" />
      {reports.isLoading ? <LoadingScreen /> : (reports.data ?? []).length === 0 ? (
        <EmptyState className="mt-6" title="Chưa có báo cáo nào" />
      ) : (
        <ul className="mt-6 space-y-3">
          {reports.data!.map((r) => (
            <li key={r.id} className="panel flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="font-medium">{r.title}</p>
                <p className="text-sm text-muted-foreground">{r.description}</p>
                <Badge variant={r.status === "approved" ? "success" : r.status === "pending" ? "warning" : "danger"}>{r.status === "approved" ? "Đã duyệt" : r.status === "pending" ? "Chờ duyệt" : "Từ chối"}</Badge>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="subtle" onClick={() => review.mutate({ id: r.id, status: "approved" })}>Duyệt</Button>
                <Button size="sm" variant="ghost" onClick={() => review.mutate({ id: r.id, status: "rejected" })}>Từ chối</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
