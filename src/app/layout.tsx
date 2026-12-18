import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Prompt } from "next/font/google";
import "./globals.css";

const prompt = Prompt({
  variable: "--font-prompt",
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["500"],
});

export const metadata: Metadata = {
  title: "Learn2earns.net — คอร์สติวสอบ IC License และ CFP ออนไลน์",
  description:
    "แพลตฟอร์มติวสอบ IC License และ CFP Module 1-4.2 ออนไลน์ สมัคร ชำระเงิน และเข้าห้องเรียนได้ทันที พร้อมคลังข้อสอบเสมือนจริง",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="th" className={`${prompt.variable} ${inter.variable} ${jetbrains.variable}`}>
      <head>
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- icon font used by the design */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
        />
      </head>
      <body className="bg-surface text-on-surface font-body antialiased min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
