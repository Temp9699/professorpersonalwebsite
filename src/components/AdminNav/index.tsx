import { DefaultNav } from '@payloadcms/next/rsc'
import React from 'react'

import { adminGroups } from '@/utilities/admin'

/**
 * Admin sidebar in the order of docs/content-model.md: CV Content · Pages · Library · Admin.
 * Payload lists collection groups first and global-only groups last, so "Pages" (globals only)
 * would come last. This wraps Payload's own nav and only re-sorts the groups it renders.
 */
type NavProps = React.ComponentProps<typeof DefaultNav>
type NavGroup = { label: string; entities: unknown[] }

const order = [adminGroups.cv, adminGroups.pages, adminGroups.library, adminGroups.admin]

const rank = (label: string) => {
  const index = order.findIndex((group) => group.en === label || group.th === label)
  return index === -1 ? order.length : index
}

const sortGroups = (node: React.ReactNode): React.ReactNode => {
  if (Array.isArray(node)) return React.Children.map(node, sortGroups)
  if (!React.isValidElement(node)) return node
  const props = node.props as { groups?: NavGroup[]; children?: React.ReactNode }
  if (Array.isArray(props.groups)) {
    const groups = [...props.groups].sort((a, b) => rank(a.label) - rank(b.label))
    return React.cloneElement(node as React.ReactElement<{ groups: NavGroup[] }>, { groups })
  }
  if (props.children === undefined) return node
  return React.cloneElement(node, undefined, sortGroups(props.children))
}

export default async function AdminNav(props: NavProps) {
  return sortGroups(await DefaultNav(props))
}
