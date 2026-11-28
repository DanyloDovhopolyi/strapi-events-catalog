import Image from "next/image";

import { cn } from "@/shared/lib/cn";

interface MediaImageProps {
  src: string;
  alt: string;
  width?: number | null | undefined;
  height?: number | null | undefined;
  priority?: boolean;
  sizes?: string;
  className?: string;
}

/** Image from Strapi. Callers render it only when the editor uploaded one: no grey placeholders. */
export function MediaImage({
  src,
  alt,
  width,
  height,
  priority,
  sizes,
  className,
}: MediaImageProps) {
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
