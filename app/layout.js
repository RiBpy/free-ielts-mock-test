import "./globals.css";
import { SITE } from "@/lib/site";
import { THEME_SCRIPT } from "@/lib/theme";

export const metadata = {
  title: { default: `${SITE.name} – Free IELTS mock tests`, template: `%s · ${SITE.name}` },
  description:
    "Practise IELTS Listening, Writing and Speaking for free, with two new Listening tests every day. Answer-key marking for Listening and strict, criteria-based AI feedback for Writing and Speaking. Scores are estimates, not official results.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#191c21" },
  ],
};

export default function RootLayout({ children }) {
  return (
    // The theme script adds the "dark" class before hydration, so React must not warn about it.
    <html lang="en-GB" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
