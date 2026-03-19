'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useLocale } from 'next-intl'
import { Globe } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'

const locales = [
  { code: 'km', label: 'ខ្មែរ' },
  { code: 'en', label: 'English' },
  { code: 'zh', label: '中文' },
] as const

export function LocaleSwitcher() {
  const currentLocale = useLocale()
  const pathname = usePathname()
  const router = useRouter()

  function switchLocale(newLocale: string) {
    // pathname is like /km/business or /km
    const segments = pathname.split('/')
    // segments[0] is '', segments[1] is locale
    segments[1] = newLocale
    router.push(segments.join('/'))
  }

  const current = locales.find((l) => l.code === currentLocale)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="inline-flex items-center gap-1.5 min-h-[44px] rounded-lg px-3 text-sm font-medium hover:bg-muted transition-colors outline-none"
        aria-label="Switch language"
      >
        <Globe className="size-4 shrink-0" />
        <span>{current?.label ?? currentLocale}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {locales.map(({ code, label }) => (
          <DropdownMenuItem
            key={code}
            onClick={() => switchLocale(code)}
            className={`min-h-[44px] cursor-pointer ${code === currentLocale ? 'text-primary font-medium' : ''}`}
          >
            {label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
