"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

/**
 * Invisible helper: listens for new or removed contributions in this Nook
 * and refreshes the page data so everyone sees the Drop Zone update live.
 */
export function DropZoneLive({ nookId }: { nookId: string }) {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    let timer: ReturnType<typeof setTimeout> | null = null;

    const channel = supabase
      .channel(`drop-zone:${nookId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "contributions",
          filter: `nook_id=eq.${nookId}`,
        },
        () => {
          if (timer) clearTimeout(timer);
          timer = setTimeout(() => router.refresh(), 400);
        }
      )
      .subscribe();

    return () => {
      if (timer) clearTimeout(timer);
      supabase.removeChannel(channel);
    };
  }, [nookId, router]);

  return null;
}
