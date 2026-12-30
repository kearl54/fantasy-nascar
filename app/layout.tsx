import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import Image from 'next/image'
import Link from 'next/link'

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: {
    default: 'RacerPicks - Fantasy NASCAR',
    template: '%s | RacerPicks - Fantasy NASCAR',
  },
  description:
    'Fantasy NASCAR — pick drivers, compete weekly, and follow the Cup Series.',
  applicationName: 'RacerPicks - Fantasy NASCAR',
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    shortcut: '/favicon.ico',
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
  manifest: '/site.webmanifest',
}

const geistSans = Geist({
  variable: "--font-geist-sans",
  display: "swap",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.className} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <header className="w-full border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950">
            <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-center">
              <Link href="/" className="inline-flex items-center">
                <Image
                  src="/racerpicks-logo.png"
                  alt="RacerPicks"
                  width={220}
                  height={60}
                  className="h-12 w-auto sm:h-14"
                  priority
                />
              </Link>
            </div>
          </header>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
