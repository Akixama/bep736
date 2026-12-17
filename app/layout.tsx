import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BEP-736 Gas — what post-quantum signatures actually cost on BSC",
  description:
    "The 9,000 gas figure quoted for ML-DSA-65 verification is about 4% of the real cost. Calldata, not verification, sets the price. Calculated from BEP-736 and BEP-496.",
  openGraph: {
    title: "BEP-736 Gas",
    description:
      "What post-quantum signature verification actually costs on BNB Smart Chain.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bg text-text">
        {children}
      </body>
    </html>
  );
}
