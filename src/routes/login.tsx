import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";

function safePath(p: string | undefined) {
  return p && p.startsWith("/") && !p.startsWith("//") ? p : "/";
}

export const Route = createFileRoute("/login")({
  validateSearch: (s: Record<string, unknown>): { redirect?: string } => ({
    redirect: typeof s["redirect"] === "string" ? (s["redirect"] as string) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Đăng nhập — Nhân Hà 3D Trafficverse" },
      { name: "description", content: "Đăng nhập để lưu tiến độ học tập, kết quả kiểm tra và báo điểm nguy hiểm." },
      { property: "og:title", content: "Đăng nhập — Nhân Hà 3D Trafficverse" },
      { property: "og:description", content: "Đăng nhập để lưu tiến độ học tập và kết quả kiểm tra." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const target = safePath(redirect);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "in") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate({ to: target });
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        toast.success("Đã tạo tài khoản", { description: "Hãy kiểm tra email để xác nhận." });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Có lỗi xảy ra");
    } finally {
      setBusy(false);
    }
  }

  async function oauth(provider: "google" | "lovable") {
    const res = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
    if (res && "error" in res && res.error) toast.error(String(res.error.message ?? res.error));
    else if (!(res && "redirected" in res && res.redirected)) navigate({ to: target });
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 px-4 py-16">
      <h1 className="text-3xl font-semibold">{mode === "in" ? "Đăng nhập" : "Tạo tài khoản"}</h1>
      <div className="grid gap-2">
        <Button variant="subtle" onClick={() => void oauth("google")}>Tiếp tục với Google</Button>
        <Button variant="subtle" onClick={() => void oauth("lovable")}>Tiếp tục với Lovable</Button>
      </div>
      <form onSubmit={submit} className="panel space-y-4 p-6">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pw">Mật khẩu</Label>
          <Input id="pw" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <Button type="submit" variant="signal" className="w-full" disabled={busy}>
          {busy ? "Đang xử lý…" : mode === "in" ? "Đăng nhập" : "Đăng ký"}
        </Button>
      </form>
      <button className="text-sm text-primary" onClick={() => setMode(mode === "in" ? "up" : "in")}>
        {mode === "in" ? "Chưa có tài khoản? Đăng ký" : "Đã có tài khoản? Đăng nhập"}
      </button>
    </div>
  );
}
