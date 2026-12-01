import type { Metadata } from "next";
import { Bungee, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const bungee = Bungee({
  variable: "--font-bungee",
  subsets: ["latin"],
  weight: "400",
});

const grotesk = Space_Grotesk({
  variable: "--font-grotesk",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "MY BIRTHDAY IS LOADING… ⚡🎂",
  description:
    "u got this link in ur DMs for a reason... prove ur a real friend. dec 23 — bring gifts 🎁",
  icons: {
    icon: "data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🎂</text></svg>",
  },
  openGraph: {
    title: "MY BIRTHDAY IS LOADING… ⚡🎂",
    description: "prove ur a real friend... take the quiz (dec 23 👀)",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${bungee.variable} ${grotesk.variable} antialiased font-sans bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
