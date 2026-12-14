'use client'

import { useTranslations } from 'next-intl'
import { useCallback, useEffect, useId, useRef, useState } from 'react'

import { usePathname } from '@/i18n/navigation'
import { cn } from '@/utilities/ui'

import { NavList } from './NavList'
import type { NavItem } from './nav'
import { SiteFooter } from './SiteFooter'

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'

/** < 1024px: "☰ Contents" button + left drawer (dialog, focus trap, Esc, overlay, scroll lock). */
export function MobileNav({
  items,
  name,
  email,
}: {
  items: NavItem[]
  name?: string | null
  email?: string | null
}) {
  const t = useTranslations()
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const pathname = usePathname()
  const previousPathnameRef = useRef(pathname)

  const close = useCallback(() => {
    setOpen(false)
    buttonRef.current?.focus()
  }, [])

  // Close on navigation, but do not reset a click that races the initial effect.
  useEffect(() => {
    if (previousPathnameRef.current !== pathname) setOpen(false)
    previousPathnameRef.current = pathname
  }, [pathname])

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        close()
        return
      }
      if (event.key !== 'Tab' || !panelRef.current) return
      const focusable = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE))
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement
      if (event.shiftKey && (active === first || !panelRef.current.contains(active))) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (active === last || !panelRef.current.contains(active))) {
        event.preventDefault()
        first.focus()
      }
    }
    const desktop = window.matchMedia('(min-width: 64rem)')
    const onChange = () => desktop.matches && setOpen(false)
    document.addEventListener('keydown', onKeyDown)
    desktop.addEventListener('change', onChange)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
      desktop.removeEventListener('change', onChange)
    }
  }, [open, close])

  return (
    <>
      <button
        aria-controls="mobile-nav-panel"
        aria-expanded={open}
        aria-haspopup="dialog"
        className="type-nav inline-flex h-[44px] items-center gap-2 rounded-(--radius-token) bg-accent px-4 text-ink"
        onClick={() => setOpen(true)}
        ref={buttonRef}
        type="button"
      >
        <span aria-hidden="true">☰</span>
        {t('Common.contents')}
      </button>

      <div
        aria-hidden={!open}
        className={cn(
          'fixed inset-0 z-50 transition-opacity duration-200',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-ink/40"
          onClick={open ? close : undefined}
        />
        <div
          aria-labelledby={titleId}
          aria-modal={open ? true : undefined}
          className={cn(
            'absolute inset-y-0 left-0 flex w-[min(20rem,85vw)] flex-col overflow-y-auto bg-bg px-6 py-5 transition-transform duration-300 ease-out',
            open ? 'translate-x-0' : '-translate-x-full',
          )}
          id="mobile-nav-panel"
          inert={!open}
          ref={panelRef}
          role="dialog"
        >
          <div className="mb-6 flex items-center justify-between">
            <p className="type-h2" id={titleId} lang="en">
              {t('Common.contents')}
            </p>
            <button
              aria-label={t('Shell.close')}
              className="inline-flex size-[44px] items-center justify-center rounded-(--radius-token) bg-accent text-ink"
              onClick={close}
              ref={closeRef}
              type="button"
            >
              <span aria-hidden="true">✕</span>
            </button>
          </div>
          <nav aria-label={t('Common.contents')}>
            <NavList items={items} onNavigate={() => setOpen(false)} />
          </nav>
          <SiteFooter email={email} name={name} />
        </div>
      </div>
    </>
  )
}
