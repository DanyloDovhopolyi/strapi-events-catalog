import Link from "next/link";

import { mediaUrl } from "@/shared/strapi";
import type { Locale } from "@/shared/config";
import { Card, CardContent } from "@/shared/ui/card";
import { MediaImage } from "@/shared/ui/media-image";

import type { Venue } from "../model/schema";

export function VenueCard({ venue, locale }: { venue: Venue; locale: Locale }) {
  const photo = venue.photos?.[0];
  return (
    <Card className="overflow-hidden py-0 transition-shadow hover:shadow-md">
      <Link
        href={`/${locale}/venues/${venue.slug}`}
        className="flex h-full flex-col"
      >
        <MediaImage
          src={photo ? mediaUrl(photo.url) : null}
          alt={photo?.alternativeText ?? ""}
          width={photo?.width}
          height={photo?.height}
          className="aspect-video w-full"
        />
        <CardContent className="space-y-1 p-4">
          <h3 className="text-lg font-semibold">{venue.name}</h3>
          <p className="text-sm text-muted-foreground">
            {venue.address.city}
            {venue.address.street ? `, ${venue.address.street}` : ""}
          </p>
        </CardContent>
      </Link>
    </Card>
  );
}
