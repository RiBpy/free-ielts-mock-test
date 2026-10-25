import "./globals.css";
import { SITE } from "@/lib/site";

export const metadata = {
  title: { default: `${SITE.name} – Free IELTS mock tests`, template: `%s · ${SITE.name}` },
  description:
    "Practise IELTS Listening, Reading, Writing and Speaking for free. Answer-key marking for Listening and Reading and strict, criteria-based AI feedback for Writing and Speaking. Scores are estimates, not official results.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-GB">
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
