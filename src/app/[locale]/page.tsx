'use client'

import { useTranslations } from 'next-intl'

function getGreetingKey(): 'goodMorning' | 'goodAfternoon' | 'goodEvening' {
  const hour = new Date().getHours()
  if (hour < 12) return 'goodMorning'
  if (hour < 18) return 'goodAfternoon'
  return 'goodEvening'
}

export default function DashboardPage() {
  const t = useTranslations('dashboard')
  const greetingKey = getGreetingKey()

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">{t(greetingKey)}</h1>

      {/* Placeholder grid for future cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Cards will be added in future tasks */}
      </div>
    </div>
  )
}
