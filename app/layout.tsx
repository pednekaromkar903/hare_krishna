import type { Metadata } from "next";
import { Inter, Rajdhani } from "next/font/google";
import "./globals.css";
import OfflineRegister from "../components/OfflineRegister";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const rajdhani = Rajdhani({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-rajdhani",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ResqNet AI — Emergency Disaster Response Platform",
  description: "A real-time emergency disaster routing and life-saving precaution dispatch network for citizens and responders in Goa, India. Powered by Gemini 1.5 Pro.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${rajdhani.variable}`}>
      <body className="font-inter bg-night-navy text-slate-100 antialiased min-h-screen flex flex-col">
        <OfflineRegister />
        {children}
      </body>
    </html>
  );
}
