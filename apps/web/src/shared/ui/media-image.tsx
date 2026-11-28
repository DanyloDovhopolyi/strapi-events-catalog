import Image from "next/image";

import { cn } from "@/shared/lib/cn";

interface MediaImageProps {
  src: string | null | undefined;
  alt: string;
  width?: number | null | undefined;
  height?: number | null | undefined;
  priority?: boolean;
  sizes?: string;
  className?: string;
}

/** Image from Strapi, or a neutral placeholder when the editor did not upload one. */
export function MediaImage({
  src,
  alt,
  width,
  height,
  priority,
  sizes,
  className,
}: MediaImageProps) {
  if (!src) {
    return (
      <div
        aria-hidden
        className={cn("bg-gradient-to-br from-muted to-accent", className)}
      />
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      width={width ?? 1200}
      height={height ?? 630}
      priority={priority ?? false}
      sizes={sizes ?? "(min-width: 768px) 33vw, 100vw"}
      className={cn("object-cover", className)}
    />
  );
}
