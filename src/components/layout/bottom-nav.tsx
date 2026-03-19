'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Home, Briefcase, Bot, MoreHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { key: 'home', href: '/', icon: Home },
  { key: 'business', href: '/business', icon: Briefcase },
  { key: 'ai', href: '/ai', icon: Bot },
  { key: 'more', href: '/more', icon: MoreHorizontal },
] as const

export function BottomNav() {
  const t = useTranslations('nav')
  const pathname = usePathname()

  const pathSegments = pathname.split('/')
  const section = pathSegments.length > 2 ? '/' + pathSegments.slice(2).join('/') : '/'

  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t bg-background">
      <ul className="flex h-16">
        {navItems.map(({ key, href, icon: Icon }) => {
          const isActive = section === href
          return (
            <li key={key} className="flex-1">
              <Link
                href={href}
                className={cn(
                  'flex flex-col items-center justify-center gap-1 min-h-[44px] h-full w-full text-xs font-medium transition-colors',
                  isActive
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <Icon className="size-5 shrink-0" />
                <span>{t(key)}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
