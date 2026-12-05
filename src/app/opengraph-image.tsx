import { LANDING_COPY } from "@/lib/marketing-copy";
import { ImageResponse } from "next/og";
import { PRODUCT } from "@/lib/constants";

export const alt = `${PRODUCT.name}. ${PRODUCT.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 32,
        width: "100%",
        height: "100%",
        background: "#090d15",
        color: "#f4f7fc",
        padding: 80,
        fontSize: 44,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 14,
            background: "#5b8cff",
            color: "#090d15",
            width: 64,
            height: 64,
          }}
        >
          &gt;
        </div>
        <div>{PRODUCT.name}</div>
      </div>
      <div style={{ fontSize: 78, fontWeight: 700 }}>{PRODUCT.tagline}</div>
      <div style={{ color: "#aab8cc", fontSize: 28 }}>
        {LANDING_COPY.socialDescription}
      </div>
    </div>,
    size,
  );
}
