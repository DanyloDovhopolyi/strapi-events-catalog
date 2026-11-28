import type { Core } from "@strapi/strapi";

import { previewPathFor } from "../src/domain/preview-path";

const config = ({
  env,
}: Core.Config.Shared.ConfigParams): Core.Config.Admin => ({
  auth: {
    secret: env("ADMIN_JWT_SECRET")!,
  },
  apiToken: {
    salt: env("API_TOKEN_SALT")!,
  },
  transfer: {
    token: {
      salt: env("TRANSFER_TOKEN_SALT")!,
    },
  },
  secrets: {
    encryptionKey: env("ENCRYPTION_KEY")!,
  },
  preview: {
    enabled: Boolean(env("PUBLIC_WEB_URL") && env("PREVIEW_SECRET")),
    config: {
      // The admin may embed only the frontend; the frontend allows the admin back via CSP frame-ancestors.
      allowedOrigins: [env("PUBLIC_WEB_URL", "http://localhost:3000")],
      async handler(uid, { documentId, locale }) {
        const document = (await strapi
          .documents(uid as never)
          .findOne({ documentId, locale })) as {
          slug?: string | null;
        } | null;
        const pathname = previewPathFor(uid, locale ?? "uk", document);
        if (!pathname) return null;
        const params = new URLSearchParams({
          url: pathname,
          secret: env("PREVIEW_SECRET", ""),
        });
        return `${env("PUBLIC_WEB_URL")}/api/preview?${params.toString()}`;
      },
    },
  },
  flags: {
    nps: env.bool("FLAG_NPS", true),
    promoteEE: env.bool("FLAG_PROMOTE_EE", true),
    docLinks: env.bool("FLAG_DOC_LINKS", true),
  },
});

export default config;
