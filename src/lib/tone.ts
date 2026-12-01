import type { Tone } from "@/types/dashboard";

/** Single mapping from semantic tone to design-token classes. */
export const toneText: Record<Tone, string> = {
  primary: "text-color-primary",
  teal: "text-color-tealtext",
  amber: "text-color-ambertext",
  red: "text-color-redtext",
  neutral: "text-color-secondary",
};
export const toneFill: Record<Tone, string> = {
  primary: "bg-color-primary",
  teal: "bg-color-teal",
  amber: "bg-color-amber",
  red: "bg-color-red",
  neutral: "bg-color-secondary",
};
export const toneStroke: Record<Tone, string> = {
  primary: "var(--token-color-primary)",
  teal: "var(--token-color-teal)",
  amber: "var(--token-color-amber)",
  red: "var(--token-color-red)",
  neutral: "var(--token-color-secondary)",
};
