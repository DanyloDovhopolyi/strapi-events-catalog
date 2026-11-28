import { Onest, Unbounded } from "next/font/google";

/** Shared by the locale layout and the global 404/error documents, which render their own <html>. */
export const onest = Onest({
  subsets: ["latin", "cyrillic"],
  variable: "--font-onest",
});
export const unbounded = Unbounded({
  subsets: ["latin", "cyrillic"],
  variable: "--font-unbounded",
});
