import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import { Sidebar } from '@/components/layout/sidebar'
import { BottomNav } from '@/components/layout/bottom-nav'
import { FAB } from '@/components/layout/fab'
import { Header } from '@/components/layout/header'
import '../globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'SME Platform',
  description: 'Cambodia SME Management Platform',
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const messages = await getMessages()

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body
        className={`min-h-full flex flex-col ${locale === 'km' ? 'leading-[1.8]' : 'leading-normal'}`}
      >
        <NextIntlClientProvider messages={messages}>
          {/* Desktop sidebar */}
          <Sidebar />

          {/* Main area — offset by sidebar on desktop */}
          <div className="flex flex-1 flex-col lg:ml-64">
            <Header />
            <main className="flex-1 p-4 lg:p-6 pb-24 lg:pb-6">
              {children}
            </main>
          </div>

          {/* Mobile nav */}
          <BottomNav />

          {/* Floating action button (mobile) */}
          <FAB />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
