import { mediaSizes, publicImageCandidates } from "@/modules/public/responsive-media";
import Image from "next/image";

export function PostImage({
  src,
  alt,
  width,
  height,
  className,
  priority = false,
  placement,
}: {
  src: string;
  alt: string;
  width?: number | null;
  height?: number | null;
  className?: string;
  priority?: boolean;
  placement?: keyof typeof mediaSizes;
}) {
  const resolvedWidth = width && width > 0 ? width : 1200;
  const resolvedHeight = height && height > 0 ? height : 630;
  // Match the static paths in next.config.ts. Managed and legacy asset URLs
  // go directly to their delivery endpoint, including authenticated previews.
  const staticImage = (src.startsWith("/images/") || src.startsWith("/_next/static/media/")) && !src.includes("?");
  const unoptimized = !staticImage || !width || !height;

  // Public placements opt in. Editor previews keep their original delivery path.
  const candidates = placement && publicImageCandidates(src);
  if (placement && candidates) {
    // Mobile preload scanners can use a provisional desktop viewport. Let the
    // media-qualified hint start the request, then reuse it after layout.
    const lead = priority && placement === "stack";
    const sizes = mediaSizes[placement];
    return (
      <>
        {lead && (
          <link
            rel="preload"
            as="image"
            media="(max-width: 60rem), (min-width: 72rem)"
            imageSrcSet={candidates}
            imageSizes={sizes}
            fetchPriority="high"
          />
        )}
        <picture className="contents">
          <source srcSet={candidates} sizes={sizes} />
          <img
            src={src}
            alt={alt}
            width={resolvedWidth}
            height={resolvedHeight}
            className={className}
            loading={priority && !lead ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            decoding="async"
          />
        </picture>
      </>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={resolvedWidth}
      height={resolvedHeight}
      className={className}
      priority={priority}
      sizes={placement && staticImage ? mediaSizes[placement] : undefined}
      unoptimized={unoptimized}
    />
  );
}
