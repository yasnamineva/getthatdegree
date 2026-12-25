import type { Metadata } from "next";
import { Onest, Playfair_Display } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const onest = Onest({ variable: "--font-onest", subsets: ["latin", "cyrillic"] });
const playfair = Playfair_Display({ variable: "--font-playfair", style: "italic", subsets: ["latin", "cyrillic"] });

export const metadata: Metadata = { title: "404 · GetThatDegree" };

// Unmatched URLs never reach the [lang] layout, so this page is bilingual.
export default function GlobalNotFound() {
  return (
    <html lang="bg" className={`${onest.variable} ${playfair.variable} antialiased`}>
      <body className="hero flex min-h-screen items-center justify-center px-5 text-center">
        <div>
          <p className="font-serif text-7xl font-bold text-primary/30">404</p>
          <h1 className="mt-4 font-serif text-3xl font-semibold">Страницата не е намерена · Page not found</h1>
          <div className="mt-8 flex justify-center gap-3">
            <Link href="/bg" className="rounded-full bg-primary px-5 py-3 font-semibold text-white">
              Към началото
            </Link>
            <Link href="/en" className="rounded-full border border-control bg-white px-5 py-3 font-semibold">
              Back home
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
