'use client'
import {
  useForm,
  useAllFormFields,
  useTranslation,
  useLivePreviewContext,
  useLocale,
} from '@payloadcms/ui'
import { useEffect, useState } from 'react'
import { roles, colors, sizeKeys, colorKeys, isColor, contrast } from '@/utilities/appearance'

export default function AppearanceControls() {
  const [fields, dispatch] = useAllFormFields()
  const { setModified } = useForm()
  const lang = useTranslation().i18n.language === 'th' ? 'th' : 'en'
  const { code } = useLocale()
  const { url, setURL } = useLivePreviewContext()
  const [sample, setSample] = useState('/about')
  useEffect(() => {
    if (typeof url !== 'string' || !url) return
    const next = new URL(url, location.origin)
    next.searchParams.set('path', '/' + code + sample)
    if (next.href !== url) setURL(next.href)
  }, [url, setURL, sample, code])
  function change(path: string, value: string | number) {
    dispatch({ type: 'UPDATE', path, value })
    setModified(true)
  }
  function reset() {
    for (const key of sizeKeys) change(key, 100)
    for (const key of colorKeys) change(key, colors[key].value)
  }
  const color = (key: keyof typeof colors) => {
    const value = fields[key]?.value
    return isColor(value) ? value : colors[key].value
  }
  return (
    <div>
      <label>
        {lang === 'th' ? 'หน้าตัวอย่าง' : 'Preview page'}{' '}
        <select value={sample} onChange={(e) => setSample(e.target.value)}>
          <option value="/about">{lang === 'th' ? 'เกี่ยวกับฉัน' : 'About'}</option>
          <option value="">{lang === 'th' ? 'หน้าแรก' : 'Home'}</option>
          <option value="/research">{lang === 'th' ? 'งานวิจัย' : 'Research'}</option>
        </select>
      </label>
      <div
        style={{
          background: color('background'),
          color: color('text'),
          padding: '1rem',
          marginBlock: '1rem',
          borderLeft: '4px solid ' + color('accent'),
        }}
      >
        {sizeKeys.map((key, i) => (
          <div
            key={key}
            style={{
              fontSize:
                ([1.9, 1.5, 1, 0.85, 0.95][i] * Number(fields[key]?.value || 100)) / 100 + 'rem',
              color: key === 'body' ? color('text') : color(`${key}Color`),
            }}
          >
            {roles[key][lang]}
          </div>
        ))}
      </div>
      {colorKeys.map((key) => (
        <label key={key} style={{ display: 'inline-grid', marginInlineEnd: '1em' }}>
          {colors[key][lang]}
          <input
            aria-label={colors[key][lang] + ' HEX'}
            style={{ width: '7rem' }}
            value={String(fields[key]?.value ?? colors[key].value)}
            onChange={(e) => change(key, e.target.value)}
          />
          <input
            aria-label={colors[key][lang]}
            type="color"
            value={color(key)}
            onChange={(e) => change(key, e.target.value)}
          />
        </label>
      ))}
      <p aria-live="polite">
        {colorKeys
          .filter((key) => key !== 'background' && key !== 'accent')
          .map((key) => {
            const ratio = contrast(color(key), color('background'))
            return (
              <span key={key}>
                {colors[key][lang]} {ratio.toFixed(2)}∶1{' '}
                {ratio < 4.5 ? (lang === 'th' ? 'ความต่างสีต่ำ' : 'Low contrast') : '✓'}{' '}
              </span>
            )
          })}
      </p>
      <button type="button" onClick={reset}>
        {lang === 'th' ? 'คืนค่าเริ่มต้นในฉบับร่าง' : 'Reset to defaults in draft'}
      </button>
    </div>
  )
}
