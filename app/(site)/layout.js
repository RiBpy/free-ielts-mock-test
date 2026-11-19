import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { BackToTop } from "@/components/layout/BackToTop";
import { NewsAudioProvider } from "@/components/news/NewsAudioProvider";
import { NewsButton } from "@/components/news/NewsButton";

export default function SiteLayout({ children }) {
  return (
    // Keeps News Today playing while the listener moves between these pages.
    <NewsAudioProvider>
      <SiteHeader />
      <NewsButton />
      <main id="main">{children}</main>
      <SiteFooter />
      <BackToTop />
    </NewsAudioProvider>
  );
}
