import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { I18nProvider } from "@/lib/i18n/provider";
import { Sidebar } from "@/components/shell/sidebar";
import { Topbar } from "@/components/shell/topbar";
import { MobileNav } from "@/components/shell/mobile-nav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  // Devanagari (Hindi/Marathi) falls through to the system-ui stack.
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: {
    default: "HealthSphere — Your lifelong health record",
    template: "%s · HealthSphere",
  },
  description:
    "A secure personal health platform: medical history, medicines, reports, vitals and wearable trends — everything about your health in one calm place.",
  applicationName: "HealthSphere",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#f5f8fb",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full">
        <I18nProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow-lg"
          >
            Skip to content
          </a>
          <Sidebar />
          <div className="lg:ps-60">
            <Topbar />
            <main id="main" className="mx-auto max-w-6xl px-4 pb-24 pt-6 lg:px-8 lg:pb-12">
              {children}
            </main>
          </div>
          <MobileNav />
        </I18nProvider>
      </body>
    </html>
  );
}
