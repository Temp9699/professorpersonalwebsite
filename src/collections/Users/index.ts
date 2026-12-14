import type { CollectionConfig } from 'payload'

import { authenticated } from '@/access/authenticated'
import { adminGroups } from '@/utilities/admin'

/** People who can log in to the admin. Not shown on the website. */
export const Users: CollectionConfig<'users'> = {
  slug: 'users',
  labels: {
    singular: { en: 'User', th: 'ผู้ใช้' },
    plural: { en: 'Users', th: 'ผู้ใช้' },
  },
  access: {
    admin: authenticated,
    create: authenticated,
    delete: authenticated,
    read: authenticated,
    update: authenticated,
  },
  admin: {
    group: adminGroups.admin,
    defaultColumns: ['name', 'email'],
    useAsTitle: 'name',
    description: {
      en: 'Accounts that can log in to this admin panel. You can change the admin language (English / ไทย) in your account settings.',
      th: 'บัญชีที่เข้าสู่ระบบจัดการเว็บไซต์นี้ได้ เปลี่ยนภาษาของหน้าจัดการ (English / ไทย) ได้ที่การตั้งค่าบัญชีของคุณ',
    },
  },
  auth: true,
  fields: [
    {
      name: 'name',
      type: 'text',
      label: { en: 'Name', th: 'ชื่อ' },
      admin: {
        description: {
          en: 'Shown in the admin only.',
          th: 'แสดงเฉพาะในหน้าจัดการเท่านั้น',
        },
      },
    },
  ],
  timestamps: true,
}
