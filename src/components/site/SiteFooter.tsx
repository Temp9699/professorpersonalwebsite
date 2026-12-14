import { textLang } from '@/i18n/textLang'
import { cn } from '@/utilities/ui'

/** Short rule, name, email (Profile.name / Profile.footerEmail). Renders nothing without both. */
export function SiteFooter({
  name,
  email,
  className,
}: {
  name?: string | null
  email?: string | null
  className?: string
}) {
  if (!name && !email) return null
  return (
    <footer className={cn('mt-10', className)}>
      <div aria-hidden="true" className="mb-4 h-px w-12 bg-border" />
      {name && (
        <p className="type-nav font-semibold text-ink" lang={textLang(name)}>
          {name}
        </p>
      )}
      {email && (
        <p className="type-meta mt-1">
          <a className="hover:underline" href={`mailto:${email}`}>
            {email}
          </a>
        </p>
      )}
    </footer>
  )
}
