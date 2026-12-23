'use client'
import { useForm, useAllFormFields, useTranslation, useLocale } from '@payloadcms/ui'
import {
  roles,
  colors,
  sizeKeys,
  colorKeys,
  roleColors,
  fonts,
  fontKey,
  isColor,
  contrast,
} from '@/utilities/appearance'
import { desktopPixels } from '@/utilities/fontSize'
import { PixelInput, sizeHelp } from './PixelSize'
import './AppearanceControls.css'

export default function AppearanceControls() {
  const [fields, dispatch] = useAllFormFields()
  const { setModified } = useForm()
  const lang = useTranslation().i18n.language === 'th' ? 'th' : 'en'
  const locale = useLocale().code === 'th' ? 'th' : 'en'
  const change = (path: string, value: string | number) => {
    dispatch({ type: 'UPDATE', path, value })
    setModified(true)
  }
  const reset = () => {
    for (const key of sizeKeys) {
      change(key, 100)
      change(fontKey(key), 'original')
    }
    for (const key of colorKeys) change(key, colors[key].value)
  }
  const color = (key: keyof typeof colors) => {
    const value = fields[key]?.value
    return isColor(value) ? value : colors[key].value
  }

  function colorControl(key: keyof typeof colors, label: string, checkContrast: boolean) {
    const ratio = contrast(color(key), color('background'))
    return (
      <div className="appearance-color">
        <label>
          {lang === 'th' ? 'สี' : 'Color'}
          <input
            aria-label={label + ' HEX'}
            value={String(fields[key]?.value ?? colors[key].value)}
            onChange={(e) => change(key, e.target.value)}
          />
        </label>
        <input
          aria-label={label}
          type="color"
          value={color(key)}
          onChange={(e) => change(key, e.target.value)}
        />
        {checkContrast && (
          <small aria-live="polite">
            {ratio.toFixed(2)}∶1{' '}
            {ratio < 4.5 ? (lang === 'th' ? 'ความต่างสีต่ำ' : 'Low contrast') : '✓'}
          </small>
        )}
      </div>
    )
  }

  return (
    <div className="appearance-controls">
      <p>{sizeHelp[lang]}</p>
      {sizeKeys.map((role) => (
        <fieldset key={role}>
          <legend>{roles[role][lang]}</legend>
          {colorControl(roleColors[role], roles[role][lang], true)}
          <div className="appearance-font">
            <label>
              {lang === 'th' ? 'แบบอักษร' : 'Font'}
              <select
                aria-label={roles[role][lang] + (lang === 'th' ? ' แบบอักษร' : ' font')}
                value={String(fields[fontKey(role)]?.value ?? 'original')}
                onChange={(e) => change(fontKey(role), e.target.value)}
              >
                {Object.entries(fonts).map(([key, f]) => (
                  <option key={key} value={key}>
                    {key === 'original' && lang === 'th' ? 'เดิม' : f.label}
                  </option>
                ))}
              </select>
            </label>
            <label htmlFor={'appearance-size-' + role}>
              {lang === 'th' ? 'ขนาด (px)' : 'Size (px)'}
              <PixelInput
                id={'appearance-size-' + role}
                base={desktopPixels(role, locale)}
                value={fields[role]?.value}
                onChange={(v) => change(role, v)}
              />
            </label>
          </div>
        </fieldset>
      ))}
      <fieldset>
        <legend>{lang === 'th' ? 'สีเว็บไซต์' : 'Website colors'}</legend>
        {(['background', 'accent', 'link'] as const).map((key) => (
          <div key={key}>
            <strong>{colors[key][lang]}</strong>
            {colorControl(key, colors[key][lang], key === 'link')}
          </div>
        ))}
      </fieldset>
      <button type="button" onClick={reset}>
        {lang === 'th' ? 'คืนค่าเริ่มต้นในฉบับร่าง' : 'Reset to defaults in draft'}
      </button>
    </div>
  )
}
