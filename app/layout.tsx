import type { Metadata, Viewport } from "next";
import { Archivo, Covered_By_Your_Grace } from "next/font/google";
import { PWARegister } from "@/components/PWARegister";
import { DialogProvider } from "@/components/ui/Dialog";
import "./globals.css";

const print = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-print",
  display: "swap",
});

const pen = Covered_By_Your_Grace({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-pen",
  display: "swap",
});

export const metadata: Metadata = {
  title: "WC26 Final Call — World Cup 2026 Bracket Predictor",
  description:
    "48 Teams. One Champion. Your Call. Pick every winner of the FIFA World Cup 2026, from the group stage to the final.",
  applicationName: "WC26 Final Call",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "WC26",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b6844",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${print.variable} ${pen.variable}`}
    >
      <body className="min-h-screen font-sans antialiased">
        <DialogProvider>{children}</DialogProvider>
        <PWARegister />
      </body>
    </html>
  );
}
