import type { Metadata } from "next";
import { headers } from "next/headers";
import { Inter, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { Notifications } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme";
import { PRODUCT } from "@/lib/constants";
import { readSiteConfig } from "@/lib/env";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
});

export const metadata: Metadata = {
  metadataBase: new URL(readSiteConfig().origin),
  title: { default: PRODUCT.name, template: `%s | ${PRODUCT.name}` },
  description: PRODUCT.description,
};

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider nonce={nonce}>
          {children}
          <Notifications />
        </ThemeProvider>
      </body>
    </html>
  );
}
