import type { Field } from 'payload'

export type CurrentValueSource =
  | 'home-page'
  | 'website-pages'
  | 'site-settings'
  | 'publications'
  | 'entries'
  | 'activities'
  | 'sections'
  | 'media'

export function currentValue(source: CurrentValueSource) {
  return { Field: { path: '@/components/CurrentValue/Field', serverProps: { source } } }
}

export const currentValueInfo = {
  en: 'An inherited value is shown until you enter your own.',
  th: 'แสดงค่าที่ใช้อยู่จนกว่าคุณจะกรอกค่าใหม่',
}

export function withLocalizedText<T extends { fields: Field[] }>(
  collection: T,
  source: CurrentValueSource,
): T {
  return { ...collection, fields: showLocalizedText(collection.fields, source) }
}

function showLocalizedText(fields: Field[], source: CurrentValueSource): Field[] {
  return fields.map((field) => {
    if (field.type === 'tabs')
      return {
        ...field,
        tabs: field.tabs.map((tab) => ({ ...tab, fields: showLocalizedText(tab.fields, source) })),
      }
    if ('fields' in field) return { ...field, fields: showLocalizedText(field.fields, source) }
    if (
      (field.type !== 'text' && field.type !== 'textarea') ||
      !field.localized ||
      field.admin?.hidden
    )
      return field
    return {
      ...field,
      admin: {
        ...field.admin,
        components: { ...currentValue(source), ...field.admin?.components },
      },
    } as Field
  })
}
