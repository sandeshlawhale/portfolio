import { ImageResponse } from "next/og";
import { getCaseStudy } from "@/lib/data";
import { OG, OG_SIZE, ogFonts, ogImageUrl } from "@/utils/og";

export const alt = "Case study by Sandesh Lawhale";
export const size = OG_SIZE;
export const contentType = "image/png";
export const revalidate = 60;

/** Share image for one case study: name, type and year on the left, its screenshot on the right. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cs = await getCaseStudy(slug);

  const name = (cs?.project.name || "Case study").toUpperCase();
  const label = cs ? `CASE STUDY ${String(cs.index).padStart(2, "0")}` : "CASE STUDY";
  const meta = [cs?.project.category, cs?.project.quickInfo?.date].filter(Boolean).join(" · ").toUpperCase();
  const cover = cs && typeof cs.project.image === "string" && cs.project.image ? ogImageUrl(cs.project.image, 1000) : "";

  const fonts = await ogFonts(name, `SL°${label}SANDESH LAWHALE${meta}`);
  // Longer names get smaller so they fit in three lines
  const fontSize = name.length > 22 ? 96 : name.length > 12 ? 116 : 140;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: OG.bg,
          color: OG.ink,
          fontFamily: "Mono",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: cover ? 640 : "100%",
            padding: "56px 0 56px 64px",
          }}
        >
          <div style={{ display: "flex", gap: 28, fontSize: 22, letterSpacing: 2, color: OG.muted }}>
            <span style={{ color: OG.ink }}>SL°</span>
            <span>{label}</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
            <div
              style={{
                display: "flex",
                fontFamily: "Display",
                fontSize,
                lineHeight: 0.86,
                letterSpacing: -4,
              }}
            >
              {name}
            </div>
            {meta && (
              <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 22, letterSpacing: 2, color: OG.muted }}>
                <span style={{ width: 12, height: 12, borderRadius: 12, background: OG.signal }} />
                {meta}
              </div>
            )}
          </div>

          <div style={{ display: "flex", fontSize: 20, letterSpacing: 2, color: OG.muted }}>SANDESH LAWHALE</div>
        </div>

        {cover && (
          <div
            style={{
              position: "absolute",
              right: -90,
              top: 90,
              width: 620,
              height: 450,
              display: "flex",
              borderRadius: 20,
              overflow: "hidden",
              border: `1px solid ${OG.line}`,
              transform: "rotate(-4deg)",
              boxShadow: "0 40px 90px rgba(0,0,0,0.55)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- next/og renders plain <img> */}
            <img src={cover} alt="" width={620} height={450} style={{ objectFit: "cover", objectPosition: "top" }} />
          </div>
        )}
      </div>
    ),
    { ...size, fonts }
  );
}
