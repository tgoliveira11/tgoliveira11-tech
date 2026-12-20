import { ImageResponse } from "next/og";
import {
  PROFESSIONAL_HEADLINE,
  SITE_INTRODUCTION,
  SITE_NAME,
} from "@/modules/public/editorial-taxonomy";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "stretch",
          background: "#f6f9fd",
          color: "#15283f",
          display: "flex",
          flexDirection: "column",
          fontFamily: "Arial, Helvetica, sans-serif",
          height: "100%",
          justifyContent: "space-between",
          padding: "68px 76px",
          width: "100%",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "26px" }}>
          <div
            style={{
              color: "#1856a4",
              fontSize: 28,
              fontWeight: 700,
              letterSpacing: 0,
              textTransform: "uppercase",
            }}
          >
            {PROFESSIONAL_HEADLINE}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 72,
              fontWeight: 800,
              letterSpacing: 0,
              lineHeight: 1.02,
              maxWidth: 980,
            }}
          >
            {SITE_NAME}
          </div>
          <div
            style={{
              color: "#465d74",
              display: "flex",
              fontSize: 34,
              lineHeight: 1.24,
              maxWidth: 980,
            }}
          >
            {SITE_INTRODUCTION}
          </div>
        </div>
        <div
          style={{
            borderTop: "3px solid #1856a4",
            color: "#465d74",
            display: "flex",
            fontSize: 26,
            justifyContent: "space-between",
            paddingTop: 28,
            width: "100%",
          }}
        >
          <span>Enterprise AI Platforms</span>
          <span>Cloud Architecture</span>
          <span>Engineering Leadership</span>
        </div>
      </div>
    ),
    size
  );
}
