import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import SessionProvider from "@/components/providers/SessionProvider";
import MainHeader from "@/components/layout/MainHeader";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AI CV Generator | Groq Powered",
  description: "Modern AI-powered CV generator using Groq",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <SessionProvider>
          <MainHeader />
          <main className="min-h-screen bg-black text-white pt-16 lg:pt-20">
            {children}
          </main>
          <Toaster />
        </SessionProvider>
      </body>
    </html>
  );
}

