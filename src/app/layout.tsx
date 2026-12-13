import type { Metadata } from "next";
import "./globals.css";
import "@/styles/cards.css";
import "@/styles/category.css";
import "@/styles/pages.css";
import "@/styles/cropper.css";
import { Sidebar } from "@/components/Sidebar";
import { Topbar } from "@/components/Topbar";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Footer } from "@/components/Footer";
import { SITE_NAME, TAGLINE, SITE_URL } from "@/lib/site";
import { CommandPalette } from "@/components/CommandPalette";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — free tools that run in your browser`,
    template: `%s | ${SITE_NAME}`,
  },
  description: TAGLINE,
};

const themeScript = `(function(){try{var t=localStorage.getItem("theme");if(t!=="dark")t="light";var r=document.documentElement;r.setAttribute("data-theme",t);r.style.colorScheme=t;}catch(e){document.documentElement.setAttribute("data-theme","light");}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <meta name="color-scheme" content="light dark" />
      </head>
      <body>
        <ScrollToTop />
        <CommandPalette />
        <div className="shell">
          <div className="content">
            <Topbar />
            <main>{children}</main>
            <Footer />
          </div>
          <Sidebar />
        </div>
      </body>
    </html>
  );
}