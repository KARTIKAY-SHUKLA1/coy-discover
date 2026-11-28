import type { Metadata, Viewport } from "next";
import "./globals.css";
import BottomNav from "@/components/layout/BottomNav";

export const metadata: Metadata = {
  title: {
    default: "Coy Discover",
    template: "%s | Coy Discover",
  },
  description:
    "Discover people around you. Like anonymously — reveal only on a mutual match.",
  applicationName: "Coy Discover",
  keywords: ["coy", "discover", "dating", "match", "anonymous"],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#FFFFFF",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {/*
         * App shell: narrow centered column matching Coy's layout.
         * max-w-app = 480px — the same comfortable mobile-first column
         * observed on app.getcoy.com even on wide desktop viewports.
         */}
        <div className="relative mx-auto w-full max-w-app bg-white min-h-dvh">
          <div id="app-content">{children}</div>
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
