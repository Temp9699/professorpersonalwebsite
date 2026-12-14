import { notFound } from 'next/navigation'

/** Sends unknown paths under `/{locale}` to the localized `[locale]/not-found.tsx`. */
export default function CatchAll() {
  notFound()
}
