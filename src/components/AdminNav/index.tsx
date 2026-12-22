import { DefaultNav } from '@payloadcms/next/rsc'

// Retain Payload's mobile drawer, account menu, preferences and logout.
export default function AdminNav(props: React.ComponentProps<typeof DefaultNav>) {
  return DefaultNav({ ...props, visibleEntities: { collections: [], globals: [] } })
}
