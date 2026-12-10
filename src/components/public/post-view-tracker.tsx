"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    tgoTrackPublicEvent?: (
      eventName: string,
      parameters?: Record<string, unknown>
    ) => void;
  }
}

export function PostViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    void fetch("/api/analytics/post-view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
      keepalive: true,
    }).catch(() => {
      // Tracking failures must not affect reading experience.
    });
  }, [slug]);

  useEffect(() => {
    const trackedDepths = new Set<number>();
    let completionTracked = false;
    let frame: number | null = null;
    const initialScroll = window.scrollY;

    function trackArticleDepth() {
      frame = null;
      const content = document.getElementById("article-reading-content");
      const track = window.tgoTrackPublicEvent;
      if (!track || !content || window.scrollY <= initialScroll) return;

      const { top, height } = content.getBoundingClientRect();
      const scrollDepth = getArticleScrollDepth(top, height, window.innerHeight);

      for (const threshold of [25, 50, 75]) {
        if (scrollDepth >= threshold && !trackedDepths.has(threshold)) {
          trackedDepths.add(threshold);
          track("article_scroll_depth", {
            article_slug: slug,
            scroll_depth: threshold,
          });
        }
      }

      if (scrollDepth >= 90 && !completionTracked) {
        completionTracked = true;
        track("article_completion", {
          article_slug: slug,
          scroll_depth: scrollDepth,
        });
      }
    }

    function scheduleDepthCheck() {
      if (frame === null) frame = window.requestAnimationFrame(trackArticleDepth);
    }

    window.addEventListener("scroll", scheduleDepthCheck, { passive: true });

    return () => {
      window.removeEventListener("scroll", scheduleDepthCheck);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, [slug]);

  return null;
}


export function getArticleScrollDepth(top: number, height: number, viewportHeight: number): number {
  if (height <= 0) return 0;
  return Math.max(0, Math.min(100, Math.floor(((viewportHeight - top) / height) * 100)));
}
