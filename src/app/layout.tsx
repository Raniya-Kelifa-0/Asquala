
import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { ThemeProvider } from "next-themes";
import { PT_Sans } from 'next/font/google';
import { cn } from '@/lib/utils';

const fontSans = PT_Sans({
  subsets: ["latin"],
  weight: ['400', '700'],
  variable: "--font-sans",
})

export const metadata: Metadata = {
  title: 'Asquala',
  description: 'The Asquala Learning Management System',
  icons: {
    icon: '/favicon.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body id="app-container" className={cn(
          "min-h-screen bg-background font-sans antialiased",
          fontSans.variable
        )}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
