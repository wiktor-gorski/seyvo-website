import type { Metadata } from "next";
import { Mark } from "@/components/brand/Mark";
import de from "@/content/de";
import { body, display } from "./fonts";
import "./globals.css";

export const metadata: Metadata = { title: "404 – SEYVO", robots: { index: false } };

/** Reached outside any language segment, so it uses the default language. */
export default function GlobalNotFound() {
  return (
    <html lang="de-CH" className={`${display.variable} ${body.variable}`}>
      <body>
        <main className="nf">
          <Mark size={56} />
          <h1 className="h2">{de.notFound.title}</h1>
          <p className="lead">{de.notFound.text}</p>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- separate root layout, needs a full load */}
          <a className="btn btn--primary btn--md" href="/de">
            {de.notFound.cta}
          </a>
        </main>
      </body>
    </html>
  );
}
