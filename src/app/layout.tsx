import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Providers } from "./providers"
import { APP_NAME } from "@/lib/brand"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })

export const metadata: Metadata = {
  title: `${APP_NAME} - Asisten Pembuatan Bahan Ajar`,
  description:
    "Aplikasi web untuk guru membuat RPP, slide, soal, LKS, dan bahan ajar lain dengan bantuan AI",
  keywords: ["guru", "RPP", "bahan ajar", "AI", "pendidikan", "Kurikulum Merdeka"],
  applicationName: APP_NAME,
  appleWebApp: { capable: true, title: APP_NAME, statusBarStyle: "default" },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1d4ed8",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
