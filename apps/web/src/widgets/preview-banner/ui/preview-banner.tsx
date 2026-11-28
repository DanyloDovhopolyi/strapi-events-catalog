import { draftMode } from "next/headers";

import type { Locale } from "@/shared/config";
import { t } from "@/shared/lib/i18n";

/** Shown only while draft mode is on, so an editor never mistakes a preview for the live site. */
export async function PreviewBanner({ locale }: { locale: Locale }) {
  if (!(await draftMode()).isEnabled) return null;
  return (
    <output className="flex items-center justify-center gap-3 bg-amber-300 px-4 py-2 text-sm text-black">
      <span>{t(locale, "preview.on")}</span>
      <a href={`/api/preview/exit?url=/${locale}`} className="underline">
        {t(locale, "preview.exit")}
      </a>
    </output>
  );
}
