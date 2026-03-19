'use client'

import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { LocaleSwitcher } from '@/components/shared/locale-switcher'
import { Plus } from 'lucide-react'

export function Header() {
  const t = useTranslations('common')

  return (
    <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center gap-4 px-4 lg:px-6">
        {/* App name — mobile only */}
        <span className="flex-1 text-lg font-semibold lg:hidden">{t('appName')}</span>

        {/* Spacer on desktop (sidebar takes left space) */}
        <div className="hidden lg:flex flex-1" />

        {/* New Entry button — desktop only */}
        <Button className="hidden lg:inline-flex gap-2" size="sm">
          <Plus className="size-4" />
          New Entry
        </Button>

        {/* Locale switcher — always visible */}
        <LocaleSwitcher />
      </div>
    </header>
  )
}
