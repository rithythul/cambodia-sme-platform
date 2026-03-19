'use client'

import { useState } from 'react'
import { Plus, Camera, Mic, FileText } from 'lucide-react'
import { cn } from '@/lib/utils'

const actions = [
  { icon: Camera, label: 'Camera', key: 'camera' },
  { icon: Mic, label: 'Voice', key: 'mic' },
  { icon: FileText, label: 'Manual', key: 'manual' },
] as const

export function FAB() {
  const [open, setOpen] = useState(false)

  return (
    <div className="lg:hidden fixed bottom-20 right-4 z-50 flex flex-col-reverse items-end gap-3">
      {/* Action buttons (shown when open) */}
      {open && (
        <div className="flex flex-col-reverse items-end gap-3">
          {actions.map(({ icon: Icon, label, key }) => (
            <button
              key={key}
              type="button"
              aria-label={label}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-full bg-background shadow-lg border px-4 min-h-[44px] text-sm font-medium hover:bg-muted transition-colors"
            >
              <Icon className="size-5 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Main FAB button */}
      <button
        type="button"
        aria-label={open ? 'Close' : 'Add entry'}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          'flex items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-all duration-200 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
          'min-w-[56px] min-h-[56px] size-14'
        )}
      >
        <Plus
          className={cn(
            'size-6 transition-transform duration-200',
            open && 'rotate-45'
          )}
        />
      </button>
    </div>
  )
}
