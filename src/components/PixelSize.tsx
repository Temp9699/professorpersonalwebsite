'use client'

import { useState } from 'react'
import {
  FieldDescription,
  FieldError,
  FieldLabel,
  useField,
  useFormFields,
  useLocale,
} from '@payloadcms/ui'
import type { NumberFieldClientProps } from 'payload'
import { desktopPixels, toPixels, toScale } from '@/utilities/fontSize'
import { textLang } from '@/i18n/textLang'

export const sizeHelp = {
  en: 'Font size in desktop pixels. Smaller screens adapt automatically.',
  th: 'ขนาดตัวอักษรหน่วยพิกเซลบนเดสก์ท็อป หน้าจอขนาดเล็กจะปรับโดยอัตโนมัติ',
}

export function PixelInput({
  id,
  value,
  base,
  onChange,
  disabled,
}: {
  id: string
  value: unknown
  base: number
  onChange: (value: number) => void
  disabled?: boolean
}) {
  const [empty, setEmpty] = useState(false)
  return (
    <input
      id={id}
      type="number"
      step={0.01}
      min={toPixels(85, base)}
      max={toPixels(125, base)}
      disabled={disabled}
      value={empty ? '' : toPixels(value, base)}
      onBlur={() => setEmpty(false)}
      onChange={(event) => {
        const next = event.target.valueAsNumber
        setEmpty(Number.isNaN(next))
        if (Number.isFinite(next)) onChange(toScale(next, base))
      }}
    />
  )
}

export default function PixelSize({
  field,
  path,
  readOnly,
  originalStyle,
  styleField,
  textField,
}: NumberFieldClientProps & {
  originalStyle: string
  styleField: string
  textField: string
}) {
  const { value, setValue, disabled, showError } = useField<number>({ path })
  const { code } = useLocale()
  const style = useFormFields(([fields]) => fields[styleField]?.value as string | undefined)
  const text = useFormFields(([fields]) => fields[textField]?.value as string | undefined)
  const base = desktopPixels(
    style && style !== 'original' ? style : originalStyle,
    textLang(text, code === 'th' ? 'th' : 'en'),
  )
  return (
    <div className="field-type number">
      <FieldLabel label={field.label} path={path} />
      <FieldError path={path} showError={showError} />
      <PixelInput
        id={`field-${path}`}
        value={value}
        base={base}
        onChange={setValue}
        disabled={readOnly || disabled}
      />
      <FieldDescription path={path} description={sizeHelp} />
    </div>
  )
}
