import type { Metadata } from "next";
import { Inter_Tight, Instrument_Serif } from "next/font/google";
import { HydrationGate } from "@/components/shell/HydrationGate";
import "./globals.css";

const ui = Inter_Tight({ subsets: ["latin"], variable: "--font-inter-tight" });
const display = Instrument_Serif({ subsets: ["latin"], weight: "400", variable: "--font-instrument-serif" });

export const metadata: Metadata = { title: "Boards Cafe — Operations Console" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-RW" className={`${ui.variable} ${display.variable} dark`}>
      <body>
        <HydrationGate>{children}</HydrationGate>
      </body>
    </html>
  );
}