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
          <header className="w-full bg-white">
		   <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
			<Link href="/" className="inline-flex items-center">
			  <Image
				src="/racerpicks-logo.png"
				alt="RacerPicks"
				width={220}
				height={60}
				className="h-10 w-auto sm:h-12"
				priority
			  />
			</Link>
			<div className="flex items-center gap-3 sm:gap-4">
			  <Link href="/how-to-play" className="text-sm font-medium text-black">
				How to Play
			  </Link>
			  <Link
				href="/auth/login"
				className="inline-flex min-h-10 items-center rounded-full bg-black px-4 text-sm font-semibold text-white"
			  >
				Log in
			  </Link>
			</div>
		  </div>
		  <div
			aria-hidden="true"
			className="h-1.5 bg-[repeating-linear-gradient(90deg,#111_0_0.55rem,#e4570e_0.55rem_1.1rem)]"
		  />
		</header>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
