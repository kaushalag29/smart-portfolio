import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { ThemeProvider } from "@/components/ThemeProvider";
import { NextUIProvider } from "@/components/NextUIProvider";
import { ChatProvider } from "@/contexts/ChatContext";
import ChatLayoutShell from "@/components/ChatLayoutShell";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ 
  subsets: ["latin"],
  display: "swap",
  fallback: ["system-ui", "arial"],
});

export const metadata: Metadata = {
  title: {
    template: "%s | Kaushal Kumar Agarwal",
    default: "Kaushal Kumar Agarwal",
  },
  description: "Check out my smart portfolio website with a custom AI chatbot.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} antialiased`} suppressHydrationWarning>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <NextUIProvider>
            <ChatProvider>
              <ChatLayoutShell>
                <Navbar />
                <main className="py-8 px-4 md:px-6 mx-auto max-w-7xl">
                  {children}
                </main>
                <Footer />
              </ChatLayoutShell>
            </ChatProvider>
          </NextUIProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
