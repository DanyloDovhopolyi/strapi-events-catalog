import type { Schema, Struct } from "@strapi/strapi";

export interface BlocksFaq extends Struct.ComponentSchema {
  collectionName: "components_blocks_faqs";
  info: {
    displayName: "faq";
    icon: "question";
  };
  attributes: {
    items: Schema.Attribute.Component<"blocks.faq-item", true>;
    title: Schema.Attribute.String;
  };
}

export interface BlocksFaqItem extends Struct.ComponentSchema {
  collectionName: "components_blocks_faq_items";
  info: {
    displayName: "faq-item";
    icon: "question";
  };
  attributes: {
    answer: Schema.Attribute.Text & Schema.Attribute.Required;
    question: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface BlocksHero extends Struct.ComponentSchema {
  collectionName: "components_blocks_heroes";
  info: {
    displayName: "hero";
    icon: "layout";
  };
  attributes: {
    ctaLabel: Schema.Attribute.String;
    ctaUrl: Schema.Attribute.String;
    image: Schema.Attribute.Media<"images">;
    subtitle: Schema.Attribute.String;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface BlocksRichText extends Struct.ComponentSchema {
  collectionName: "components_blocks_rich_texts";
  info: {
    displayName: "rich-text";
    icon: "bold";
  };
  attributes: {
    body: Schema.Attribute.Blocks & Schema.Attribute.Required;
  };
}

export interface BlocksUpcomingEvents extends Struct.ComponentSchema {
  collectionName: "components_blocks_upcoming_events";
  info: {
    displayName: "upcoming-events";
    icon: "calendar";
  };
  attributes: {
    limit: Schema.Attribute.Integer &
      Schema.Attribute.SetMinMax<{
        max: 24;
        min: 1;
      }> &
      Schema.Attribute.DefaultTo<6>;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface LocationAddress extends Struct.ComponentSchema {
  collectionName: "components_location_addresses";
  info: {
    displayName: "address";
    icon: "pin";
  };
  attributes: {
    city: Schema.Attribute.String & Schema.Attribute.Required;
    lat: Schema.Attribute.Decimal &
      Schema.Attribute.SetMinMax<{
        max: 90;
        min: -90;
      }>;
    lng: Schema.Attribute.Decimal &
      Schema.Attribute.SetMinMax<{
        max: 180;
        min: -180;
      }>;
    street: Schema.Attribute.String;
  };
}

export interface SharedSeo extends Struct.ComponentSchema {
  collectionName: "components_shared_seos";
  info: {
    displayName: "seo";
    icon: "search";
  };
  attributes: {
    metaDescription: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 160;
      }>;
    metaTitle: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 60;
      }>;
    shareImage: Schema.Attribute.Media<"images">;
  };
}

declare module "@strapi/strapi" {
  export namespace Public {
    export interface ComponentSchemas {
      "blocks.faq": BlocksFaq;
      "blocks.faq-item": BlocksFaqItem;
      "blocks.hero": BlocksHero;
      "blocks.rich-text": BlocksRichText;
      "blocks.upcoming-events": BlocksUpcomingEvents;
      "location.address": LocationAddress;
      "shared.seo": SharedSeo;
    }
  }
}
