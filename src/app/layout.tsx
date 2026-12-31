import type { Metadata } from "next";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { Navbar } from "@/components/Navbar";
import { Backdrop } from "@/components/Backdrop";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "NIRBHAYANET — Safety That Sees It Coming.",
  description:
    "AI-powered women's safety ecosystem bridging physical safety intelligence, DigitalShield explainable threat analysis, and cross-domain predictive protection.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Syne:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col text-[#FFFFB3] selection:bg-[#DCAB6B]/30">
        <Backdrop />
        <SmoothScrollProvider>
          <Navbar />
          <main className="flex-1 pt-20">{children}</main>
          <Footer />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
