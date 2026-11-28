// Client-safe exports only. Server code imports env from "@/shared/config/server".
export { DEFAULT_LOCALE, isLocale, LOCALES, type Locale } from "./locales";
export { pathWithDefaultLocale } from "./locale-path";
