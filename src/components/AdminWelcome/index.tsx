import type { ServerProps } from 'payload'
import React from 'react'

/**
 * Short welcome above the admin dashboard, in the admin language the professor chose.
 * Admin text lives here (not in next-intl messages): the admin has its own i18n.
 */
const links = [
  { path: '/collections/entries', en: 'CV entries', th: 'รายการประวัติผลงาน' },
  { path: '/collections/publications', en: 'Publications', th: 'ผลงานตีพิมพ์' },
  { path: '/collections/activities', en: 'Activities', th: 'กิจกรรม' },
  { path: '/collections/sections', en: 'Sections', th: 'หัวข้อย่อย' },
  { path: '/globals/profile', en: 'Profile', th: 'ข้อมูลส่วนตัว' },
  { path: '/globals/home-page', en: 'Home Page', th: 'หน้าแรก' },
]

const text = {
  en: {
    title: 'Welcome',
    intro:
      'Edit your content in English or Thai: switch the language at the top of each form. Each language is published separately with "Publish in …"; an empty language shows the other language on the website. Use "Live Preview" to see changes before publishing.',
    publishHelp:
      'Publish buttons: "Publish [language] version only" makes just the language you are editing public (use it when you wrote only one language). "Publish both languages" (in the button\'s menu) publishes Thai and English together.',
    start: 'Start here:',
  },
  th: {
    title: 'ยินดีต้อนรับ',
    intro:
      'แก้ไขเนื้อหาได้ทั้งภาษาไทยและภาษาอังกฤษ โดยเลือกภาษาที่ด้านบนของแต่ละแบบฟอร์ม แต่ละภาษาเผยแพร่แยกกันด้วยปุ่ม "เผยแพร่ใน …" หากภาษาใดยังว่างอยู่ เว็บไซต์จะแสดงเนื้อหาของอีกภาษาแทน ใช้ปุ่ม "แสดงตัวอย่าง" (Live Preview) เพื่อดูหน้าเว็บก่อนเผยแพร่',
    publishHelp:
      'ปุ่มเผยแพร่: "เผยแพร่เฉพาะฉบับ [ภาษา]" จะเผยแพร่เฉพาะภาษาที่กำลังแก้ไขอยู่ (ใช้เมื่อเขียนเพียงภาษาเดียว) ส่วน "เผยแพร่ทั้งสองภาษา" (ในเมนูของปุ่ม) จะเผยแพร่ภาษาไทยและอังกฤษพร้อมกัน',
    start: 'เริ่มต้นที่:',
  },
}

export default function AdminWelcome({ i18n, payload }: ServerProps) {
  const lang = i18n.language === 'th' ? 'th' : 'en'
  const t = text[lang]
  const admin = payload.config.routes.admin

  return (
    <section style={{ marginBottom: 'var(--base)' }}>
      <h2>{t.title}</h2>
      <p>{t.intro}</p>
      <p>{t.publishHelp}</p>
      <p>
        {t.start}{' '}
        {links.map((link, index) => (
          <React.Fragment key={link.path}>
            {index > 0 && ' · '}
            <a href={`${admin}${link.path}`}>{link[lang]}</a>
          </React.Fragment>
        ))}
      </p>
    </section>
  )
}
