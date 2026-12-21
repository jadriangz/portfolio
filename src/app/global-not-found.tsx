import type { Metadata } from "next";
import Link from "next/link";
import { ThemeScript } from "@/components/theme-script";
import en from "../../messages/en.json";
import es from "../../messages/es.json";
import { fontVariables } from "./fonts";
import "./globals.css";

// Served for every unknown URL, outside the layout: it has no language of its own.
export const metadata: Metadata = {
  title: `${es.NotFound.title} · ${en.NotFound.title}`,
};

export default function GlobalNotFound() {
  return (
    <html lang="es" className={`${fontVariables} antialiased`} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <main className="mx-auto max-w-5xl px-5 py-16">
          <h1 className="text-4xl">{es.NotFound.title}</h1>
          <p className="mt-4">{es.NotFound.text}</p>
          <Link href="/es" className="button button-primary mt-6">
            {es.NotFound.home}
          </Link>
          <section lang="en" className="mt-12 border-t border-border pt-12">
            <h2 className="text-2xl">{en.NotFound.title}</h2>
            <p className="mt-4">{en.NotFound.text}</p>
            <Link href="/en" className="button mt-6">
              {en.NotFound.home}
            </Link>
          </section>
        </main>
      </body>
    </html>
  );
}
