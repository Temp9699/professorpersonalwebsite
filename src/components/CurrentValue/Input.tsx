'use client'

import { useState } from 'react'
import {
  BulkUploadProvider,
  FieldDescription,
  FieldError,
  FieldLabel,
  TextareaInput,
  TextInput,
  UploadInput,
  useConfig,
  useField,
  useFormFields,
  useTranslation,
} from '@payloadcms/ui'
import type {
  EmailFieldClientProps,
  TextareaFieldClientProps,
  TextFieldClientProps,
  UploadFieldClientProps,
} from 'payload'
import { currentValueInfo } from '@/fields/currentValue'

type Props = {
  field: (
    TextFieldClientProps | TextareaFieldClientProps | EmailFieldClientProps | UploadFieldClientProps
  )['field']
  path: string
  readOnly?: boolean
  inherited?: string | number
  inheritFrom?: string
}

export default function CurrentInput({ field, path, readOnly, inherited, inheritFrom }: Props) {
  const { value, setValue, disabled, filterOptions, showError } = useField<string | number | null>({
    potentiallyStalePath: path,
  })
  const other = useFormFields(([fields]) => (inheritFrom ? fields[inheritFrom]?.value : undefined))
  const { config } = useConfig()
  const thai = useTranslation().i18n.language === 'th'
  // Keep an inherited value as display data. Focusing and changing the input writes only this field.
  const [editing, setEditing] = useState(false)
  const fallback = typeof other === 'string' && other.trim() ? other.trim() : inherited
  const shown = editing
    ? (value ?? fallback)
    : field.type === 'email'
      ? (value ?? fallback)
      : value || fallback
  const common = {
    label: field.label,
    localized: field.localized,
    required: field.required,
    readOnly: readOnly || disabled,
    description: fallback && !value ? currentValueInfo : field.admin?.description,
    path,
    showError,
  }
  if (field.type === 'upload') {
    const showingInherited = !value && Boolean(fallback) && !editing
    return (
      <BulkUploadProvider drawerSlugPrefix={path}>
        <UploadInput
          {...common}
          api={config.routes.api}
          serverURL={config.serverURL}
          relationTo={field.relationTo}
          filterOptions={filterOptions}
          displayPreview={field.displayPreview}
          readOnly={common.readOnly || showingInherited}
          onChange={(next) => {
            setValue(next)
            setEditing(!next)
          }}
          value={editing && !value ? undefined : (shown ?? undefined)}
        />
        {!common.readOnly && (showingInherited || (editing && fallback && !value)) && (
          <button type="button" onClick={() => setEditing(!editing)}>
            {showingInherited
              ? thai
                ? 'เปลี่ยนรูป'
                : 'Choose a different image'
              : thai
                ? 'ใช้รูปเดิม'
                : 'Keep the inherited image'}
          </button>
        )}
      </BulkUploadProvider>
    )
  }

  const onChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setEditing(true)
    setValue(event.target.value)
  }
  const text = typeof shown === 'string' ? shown : ''
  return (
    <div onBlur={() => setEditing(false)}>
      {field.type === 'textarea' ? (
        <TextareaInput {...common} rows={field.admin?.rows} value={text} onChange={onChange} />
      ) : field.type === 'email' ? (
        <div className="field-type email">
          <FieldLabel {...common} />
          <FieldError path={path} showError={showError} />
          <input
            id={`field-${path}`}
            name={path}
            type="email"
            value={text}
            onChange={onChange}
            readOnly={common.readOnly}
          />
          <FieldDescription path={path} description={common.description} />
        </div>
      ) : (
        <TextInput {...common} value={text} onChange={onChange} />
      )}
    </div>
  )
}
