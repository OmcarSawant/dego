import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";
import ErrorBoundary from "@/components/error/ErrorBoundary";

import { GoogleOAuthProvider } from '@react-oauth/google';

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

export const metadata: Metadata = {
  title: {
    default: "DEGO | Creator & Brand Marketplace",
    template: "%s | DEGO"
  },
  description: "Connect, negotiate, and grow with the next-gen sponsorship platform.",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://dego.platform",
    siteName: "DEGO",
    title: "DEGO | Creator & Brand Marketplace",
    description: "The premium orchestrator for elite creators and global brands.",
    images: [{ url: "https://api.dicebear.com/7.x/shapes/svg?seed=DEGO" }]
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans antialiased bg-background text-foreground`}>
        <ErrorBoundary>
          <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
            <ToastProvider>
              {children}
            </ToastProvider>
          </GoogleOAuthProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
