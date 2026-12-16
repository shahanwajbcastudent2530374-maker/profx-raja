import type { Metadata } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ProFx Raja | SMC, ICT & Price Action Education for Indian Traders",
    template: "%s | ProFx Raja",
  },
  description:
    "Master institutional Smart Money Concepts (SMC), ICT, XAUUSD price action, and strict risk management in Hindi & English. Courses, TradingView indicators, and 1:1 mentorship.",
  keywords: [
    "ProFx Raja",
    "SMC trading course India",
    "ICT concepts Hindi",
    "XAUUSD trading strategy",
    "TradingView indicator India",
    "Forex education India",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground selection:bg-gold/25 selection:text-foreground">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <Toaster richColors theme="dark" position="top-center" />
      </body>
    </html>
  );
}
