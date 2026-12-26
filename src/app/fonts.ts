import localFont from "next/font/local";

export const display = localFont({
  src: "../fonts/HostGrotesk-latin.woff2",
  weight: "300 800",
  variable: "--ff-display",
  display: "swap",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});

export const body = localFont({
  src: "../fonts/InstrumentSans-latin.woff2",
  weight: "400 700",
  variable: "--ff-body",
  display: "swap",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});
