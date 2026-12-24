import { ImageResponse } from "next/og";

export const size = {
  width: 64,
  height: 64,
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "transparent",
        }}
      >
        <div
          style={{
            width: 64,
            height: 64,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#FFFFFF",
            borderRadius: 14,
            border: "1px solid #E4E4E7",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ display: "flex", gap: 4 }}>
              <div
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 4,
                  background: "#09090B",
                }}
              />
              <div
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 4,
                  background: "#4F46E5",
                }}
              />
            </div>
            <div style={{ display: "flex", gap: 4 }}>
              <div
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 4,
                  background: "#09090B",
                  opacity: 0.35,
                }}
              />
              <div
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 4,
                  background: "#09090B",
                  opacity: 0.7,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
