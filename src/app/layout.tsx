import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProviders } from "@/components/providers";

export const metadata: Metadata = {
  title: { default: "IQRO — Bilimga yo‘l", template: "%s | IQRO" },
  description: "O‘rganing, mashq qiling va bilimingizdagi o‘sishni IQRO bilan kuzating.",
  applicationName: "IQRO",
};

export const viewport: Viewport = { themeColor: "#101a2b", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="uz" suppressHydrationWarning><body><AppProviders>{children}</AppProviders></body></html>;
}
