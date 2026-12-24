import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#FFFFFF",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", gap: 10 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 11,
                background: "#09090B",
              }}
            />
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 11,
                background: "#4F46E5",
              }}
            />
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 11,
                background: "#09090B",
                opacity: 0.35,
              }}
            />
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 11,
                background: "#09090B",
                opacity: 0.7,
              }}
            />
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
