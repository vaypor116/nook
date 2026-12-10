import { ImageResponse } from "next/og";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "@/lib/supabase/env";

export const alt = "A moment from Nook";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let name = "Nook";
  let description = "Small groups, posting together.";

  try {
    const { url, anonKey } = getSupabaseEnv();
    const supabase = createClient(url, anonKey);
    const { data } = await supabase
      .from("nooks")
      .select("name, description")
      .eq("id", id)
      .eq("is_public", true)
      .maybeSingle();
    if (data) {
      name = data.name;
      if (data.description) description = data.description.slice(0, 110);
    }
  } catch {
    /* fall back to the generic card */
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background:
            "linear-gradient(135deg, #f2a65a 0%, #e0623a 55%, #c2452d 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 36, fontWeight: 700 }}>
          Nook
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 30, opacity: 0.9 }}>
            This week at
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 96,
              fontWeight: 800,
              lineHeight: 1.05,
              marginTop: 12,
            }}
          >
            {name}
          </div>
          <div style={{ display: "flex", fontSize: 32, marginTop: 24, opacity: 0.9 }}>
            {description}
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
