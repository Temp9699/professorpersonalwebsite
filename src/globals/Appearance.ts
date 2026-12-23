import { APIError, type GlobalConfig, type Field } from 'payload'
import { authenticated } from '@/access/authenticated'
import { authenticatedOrPublished } from '@/access/authenticatedOrPublished'
import { revalidateGlobal } from '@/hooks/revalidate'
import { adminGroups, globalDraftVersions } from '@/utilities/admin'
import { localizedPreview } from '@/utilities/localizedPreview'
import {
  roles,
  colors,
  colorKeys,
  sizeKeys,
  isColor,
  fonts,
  fontKeys,
  fontKey,
  isFont,
} from '@/utilities/appearance'

export const Appearance: GlobalConfig<'appearance'> = {
  slug: 'appearance',
  label: { en: 'Appearance', th: 'รูปแบบเว็บไซต์' },
  access: { read: authenticatedOrPublished, update: authenticated },
  admin: {
    group: adminGroups.pages,
    ...localizedPreview(() => '/appearance-preview', 'appearance'),
    description: {
      en: 'Publish applies the design to every page in both languages. Restore an older design from Versions.',
      th: 'เมื่อเผยแพร่ รูปแบบจะใช้กับทุกหน้าทั้งสองภาษา คืนค่ารูปแบบเดิมได้จากประวัติรุ่น',
    },
  },
  versions: globalDraftVersions,
  hooks: {
    beforeChange: [
      ({ data, req }) => {
        if (
          sizeKeys.some(
            (k) => data[k] != null && (!Number.isFinite(data[k]) || data[k] < 85 || data[k] > 125),
          ) ||
          colorKeys.some((k) => data[k] != null && !isColor(data[k])) ||
          fontKeys.some((k) => data[k] != null && !isFont(data[k]))
        )
          throw new APIError(
            req.i18n.language === 'th'
              ? 'กรุณาตรวจสอบขนาด สี และแบบอักษร'
              : 'Check font sizes, color codes and font selections.',
            400,
            undefined,
            true,
          )
        return data
      },
    ],
    afterChange: [revalidateGlobal('/', 'layout')],
  },
  fields: [
    {
      name: 'samples',
      type: 'ui',
      admin: { components: { Field: '@/components/AppearanceControls' } },
    },
    ...sizeKeys.map((name): Field => ({
      name,
      type: 'number',
      min: 85,
      max: 125,
      defaultValue: 100,
      label: roles[name],
      admin: {
        hidden: true,
        description: {
          en: 'Percentage of original size (85–125).',
          th: 'ร้อยละของขนาดเดิม (85–125)',
        },
      },
    })),
    ...sizeKeys.map((role): Field => ({
      name: fontKey(role),
      type: 'select',
      label: roles[role],
      defaultValue: 'original',
      admin: { hidden: true },
      options: Object.entries(fonts).map(([value, font]) => ({
        value,
        label: value === 'original' ? { en: 'Original', th: 'เดิม' } : font.label,
      })),
    })),
    ...colorKeys.map((name): Field => ({
      name,
      type: 'text',
      label: { en: colors[name].en, th: colors[name].th },
      defaultValue: colors[name].value,
      admin: {
        hidden: true,
        description: { en: 'Six-digit color, for example #33475b.', th: 'รหัสสีหกหลัก เช่น #33475b' },
      },
    })),
  ],
}
