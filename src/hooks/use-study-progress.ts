import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import type { StudyAttempt } from "@/lib/study";

export function useStudyAttempts() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["quiz_attempts", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("quiz_attempts")
        .select("quiz_id,score,total,created_at")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return (data ?? []) as StudyAttempt[];
    },
  });
}

export function useLessonProgress() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["lesson_progress", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("lesson_progress")
        .select("lesson_slug,completed_at")
        .eq("user_id", user!.id);
      if (error) throw error;
      return data ?? [];
    },
  });

  const mutation = useMutation({
    mutationFn: async ({ slug, complete }: { slug: string; complete: boolean }) => {
      if (!user) throw new Error("Bạn cần đăng nhập để lưu tiến độ.");
      if (complete) {
        const { error } = await supabase.from("lesson_progress").upsert(
          { user_id: user.id, lesson_slug: slug },
          { onConflict: "user_id,lesson_slug" },
        );
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("lesson_progress")
          .delete()
          .eq("user_id", user.id)
          .eq("lesson_slug", slug);
        if (error) throw error;
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["lesson_progress", user?.id] }),
  });

  return {
    completed: new Set((query.data ?? []).map((row) => row.lesson_slug)),
    loading: query.isLoading,
    error: query.error,
    saving: mutation.isPending,
    setComplete: (slug: string, complete: boolean) => mutation.mutateAsync({ slug, complete }),
  };
}
