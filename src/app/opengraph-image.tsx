import { ImageResponse } from "next/og";
import { OG, OG_SIZE, ogFonts } from "@/utils/og";
import { MyData } from "@/constants/data";

export const alt = "Sandesh Lawhale, full-stack developer building AI products";
export const size = OG_SIZE;
export const contentType = "image/png";

/** Site-wide share image, used by every page without its own. */
export default async function Image() {
  const name = ["SANDESH", "LAWHALE"];
  const place = `${MyData.state}, ${MyData.country}`.toUpperCase();
  const mono = ["SL°", "PORTFOLIO", "FULL-STACK DEVELOPER", "AI · LLMS · AUTOMATION", place];
  const fonts = await ogFonts(name.join(""), mono.join(""));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: OG.bg,
          color: OG.ink,
          padding: "56px 64px",
          fontFamily: "Mono",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: OG.muted, letterSpacing: 2 }}>
          <span style={{ color: OG.ink }}>SL°</span>
          <span>PORTFOLIO</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontFamily: "Display",
              fontSize: 196,
              lineHeight: 0.84,
              letterSpacing: -8,
            }}
          >
            <span>{name[0]}</span>
            <span style={{ alignSelf: "flex-end" }}>{name[1]}</span>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 40,
              paddingTop: 22,
              borderTop: `1px solid ${OG.line}`,
              fontSize: 22,
              letterSpacing: 2,
              color: OG.muted,
            }}
          >
            <span style={{ color: OG.ink }}>FULL-STACK DEVELOPER</span>
            <span>AI · LLMS · AUTOMATION</span>
            <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ width: 12, height: 12, borderRadius: 12, background: OG.signal }} />
              {place}
            </span>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
