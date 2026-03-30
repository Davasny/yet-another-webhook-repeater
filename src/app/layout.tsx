import { Roboto, Roboto_Mono } from "next/font/google";
import type { ReactNode } from "react";

import { AppProviders } from "@/components/providers/app-providers";

import "./globals.css";

const roboto = Roboto({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "700"],
});

const robotoSans = Roboto({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "700"],
});

const robotoMono = Roboto_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500"],
});

export const metadata = {
  title: "Yet Another Webhook Repeater",
  description: "Webhook capture and replay platform",
};

const RootLayout = ({ children }: { children: ReactNode }) => {
  return (
    <html lang="en">
      <body
        className={`${roboto.variable} ${robotoSans.variable} ${robotoMono.variable} antialiased`}
      >
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
};

export default RootLayout;
