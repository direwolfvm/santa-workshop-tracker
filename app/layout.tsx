import type { Metadata, Viewport } from 'next'
import { Mountains_of_Christmas, Inter, Berkshire_Swash } from 'next/font/google'
import './globals.css'
import { themeBootScript } from '@/components/ThemeToggle'

const festive = Mountains_of_Christmas({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-festive' })
const display = Berkshire_Swash({ subsets: ['latin'], weight: '400', variable: '--font-display' })
const sans = Inter({ subsets: ['latin'], variable: '--font-sans' })

export const metadata: Metadata = {
  title: 'North Pole Live',
  description: 'Live operations board for Santa’s Workshop: countdown to Christmas, elf activity, schedule and alerts.',
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🎅</text></svg>",
  },
  appleWebApp: { capable: true, title: 'North Pole Live', statusBarStyle: 'black-translucent' },
}

export const viewport: Viewport = {
  themeColor: '#eaf2fb',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="light"
      className={`${festive.variable} ${display.variable} ${sans.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
