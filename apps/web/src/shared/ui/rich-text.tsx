"use client";

import {
  BlocksRenderer,
  type BlocksContent,
} from "@strapi/blocks-react-renderer";

/** Renders Strapi "blocks" content. The package is client-side, so it sits behind this boundary. */
export function RichText({
  content,
}: {
  content: readonly Record<string, unknown>[];
}) {
  // Strapi owns the exact block shape; the CMS schema guarantees it.
  const blocks = content as unknown as BlocksContent;
  return (
    <div className="space-y-3 leading-relaxed">
      <BlocksRenderer content={blocks} />
    </div>
  );
}
