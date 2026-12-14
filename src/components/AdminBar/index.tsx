'use client'

import type { PayloadAdminBarProps, PayloadMeUser } from '@payloadcms/admin-bar'

import { PayloadAdminBar } from '@payloadcms/admin-bar'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'

import { getClientSideURL } from '@/utilities/getURL'
import { cn } from '@/utilities/ui'

import './index.scss'

/**
 * Bar shown only to logged-in editors: link to the admin, and "Exit preview mode" while draft
 * mode is on. No per-document edit link (pages are built from several documents).
 */
export const AdminBar: React.FC<{
  adminBarProps?: PayloadAdminBarProps
}> = ({ adminBarProps }) => {
  const t = useTranslations('AdminBar')
  const [show, setShow] = useState(false)
  const router = useRouter()

  const onAuthChange = React.useCallback((user: PayloadMeUser) => {
    setShow(Boolean(user?.id))
  }, [])

  return (
    <div className={cn('admin-bar py-2 bg-black text-white', { block: show, hidden: !show })}>
      <div className="container">
        <PayloadAdminBar
          {...adminBarProps}
          className="py-2 text-white"
          classNames={{
            controls: 'font-medium text-white',
            logo: 'text-white',
            user: 'text-white',
          }}
          cmsURL={getClientSideURL()}
          logo={<span>{t('dashboard')}</span>}
          onAuthChange={onAuthChange}
          onPreviewExit={() => {
            fetch('/next/exit-preview').then(() => {
              router.refresh()
            })
          }}
          style={{
            backgroundColor: 'transparent',
            padding: 0,
            position: 'relative',
            zIndex: 'unset',
          }}
        />
      </div>
    </div>
  )
}
