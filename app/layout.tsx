import type { Metadata } from "next";
import { Inter, Golos_Text } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
});

const golos = Golos_Text({
  variable: "--font-golos",
  subsets: ["latin", "cyrillic"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Komekshi — сервис для мастеров и клиентов",
  description: "Находите проверенных мастеров рядом с вами. Вход по номеру телефона.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={`${inter.variable} ${golos.variable} h-full antialiased`}>
      <body className="min-h-full bg-paper text-ink-900">{children}</body>
    </html>
  );
}
