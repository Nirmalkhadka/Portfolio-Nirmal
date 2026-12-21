import { ImageResponse } from "next/og";
import { flagship, profile } from "@/content/profile";
import { LEVELS, levelAt, terracePoint } from "@/components/hero/terrain";

export const alt = `${profile.name}, ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function ringPath(level: number) {
  let d = "";
  for (let s = 0; s <= 72; s++) {
    const [x, y, z] = terracePoint((s / 72) * Math.PI * 2, level);
    const px = 920 + x * 58;
    const py = 470 + (-(y - 0.4) * 0.95 + z * 0.3) * 58;
    d += `${s ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  return `${d}Z`;
}

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#0f1a1c",
          color: "#ece4d0",
          position: "relative",
        }}
      >
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", top: 0, left: 0 }}>
          <circle cx="1040" cy="150" r="56" fill="#f4b23e" />
          {Array.from({ length: LEVELS }, (_, i) => (
            <path
              key={i}
              d={ringPath(levelAt(i))}
              fill="none"
              stroke={i > LEVELS * 0.6 ? "#ece4d0" : "#7fb7c4"}
              strokeOpacity={0.3 + (i / LEVELS) * 0.6}
              strokeWidth={1.4}
            />
          ))}
        </svg>
        <div style={{ display: "flex", fontSize: 28, color: "#94a39e" }}>{profile.availability}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 132, fontWeight: 700, lineHeight: 0.9, letterSpacing: -4 }}>Nirmal</div>
          <div style={{ fontSize: 132, fontWeight: 700, lineHeight: 0.9, letterSpacing: -4 }}>Khadka</div>
          <div style={{ fontSize: 34, marginTop: 28, maxWidth: 640 }}>{profile.role}</div>
          <div style={{ fontSize: 26, marginTop: 10, color: "#f4b23e" }}>
            {`${profile.currentTitle} at ${profile.currentCompany}, leading ${flagship.name}`}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
