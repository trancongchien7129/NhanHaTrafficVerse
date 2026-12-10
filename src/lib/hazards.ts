import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

export type HazardReport = {
  id: string;
  user_id: string;
  lat: number;
  lng: number;
  category: string;
  title: string;
  description: string | null;
  photo_path: string | null;
  status: "pending" | "approved" | "rejected";
  admin_note: string | null;
  created_at: string;
};

/** RLS returns approved reports to everyone, plus the signed-in user's own reports. */
export const visibleHazardsQuery = (userId: string | null) =>
  queryOptions({
    queryKey: ["hazards", "visible", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("hazard_reports")
        .select("id,user_id,lat,lng,category,title,description,photo_path,status,admin_note,created_at")
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return (data ?? []) as HazardReport[];
    },
  });
