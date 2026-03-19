'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Home, Briefcase, Bot, Users, MoreHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { key: 'home', href: '/', icon: Home },
  { key: 'business', href: '/business', icon: Briefcase },
  { key: 'ai', href: '/ai', icon: Bot },
  { key: 'community', href: '/community', icon: Users },
  { key: 'more', href: '/more', icon: MoreHorizontal },
] as const

export function Sidebar() {
  const t = useTranslations('nav')
  const pathname = usePathname()

  // Strip locale prefix to get the path segment for matching
  const pathSegments = pathname.split('/')
  // pathname is like /km/business, so index 2 is the section
  const section = pathSegments.length > 2 ? '/' + pathSegments.slice(2).join('/') : '/'

  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 z-40 w-64 flex-col border-r bg-background">
      <div className="flex h-16 items-center border-b px-6">
        <span className="text-lg font-semibold">SME Platform</span>
      </div>
      <nav className="flex-1 overflow-y-auto p-4">
        <ul className="space-y-1">
          {navItems.map(({ key, href, icon: Icon }) => {
            const isActive = section === href
            return (
              <li key={key}>
                <Link
                  href={href}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 min-h-[44px] text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  <Icon className="size-5 shrink-0" />
                  {t(key)}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </aside>
  )
}
