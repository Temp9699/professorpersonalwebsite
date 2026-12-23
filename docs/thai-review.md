# Thai text to review (AI-written)

Review the labels for the Appearance sample, font options, numeric size fields and All Entries, along with the updated editor guide.

## Admin redesign additions · pending fluent review

Review the Thai half of [the guide](admin-guide.md), AdminWelcome, PreparePages, AdminNav, EntryPreview, PageActions, AppearanceControls, Site Settings examples, Home text slots, WebsitePages, media descriptions, period errors, contact and attachment labels, and download announcements. Confirm that the difference between interface language and content language is clear, especially when publishing one locale. Check long titles on a phone. English text on Thai pages is intentional.

A fluent Thai speaker must review every entry below before handover (backlog T-026).
Tick items off or correct them in the source file listed. Newest additions at the bottom.

## Admin labels and help text (T-003 — `src/collections/*`, `src/globals/*`)

```text
## sections | หัวข้อย่อย | หัวข้อที่ใช้จัดกลุ่มรายการในแต่ละหน้า เช่น "Degrees" ในหน้าการศึกษา ทุกรายการ ผลงานตีพิมพ์ และกิจกรรม ต้องอยู่ในหัวข้อย่อยหนึ่งหัวข้อ หัวข้อที่ยังไม่มีรายการที่เผยแพร่จะไม่แสดงบนเว็บไซต์
  title | ชื่อหัวข้อ | แสดงเหนือกลุ่มรายการ เช่น "Degrees" ตามแบบของเว็บไซต์ หัวข้อใช้ภาษาอังกฤษทั้งสองภาษา ให้คัดลอกหัวข้อภาษาอังกฤษมาใส่ในฉบับภาษาไทย เว้นแต่ต้องการใช้หัวข้อภาษาไทย
  page | หน้าเว็บ | หน้าเว็บที่หัวข้อนี้จะแสดง
  sortOrder | ลำดับในหน้า | ตัวเลขน้อยจะแสดงก่อน แนะนำให้เว้นทีละ 10 (10, 20, 30) เพื่อให้แทรกหัวข้อใหม่ระหว่างกลางได้ภายหลัง
## entries | รายการประวัติผลงาน | หนึ่งรายการในประวัติผลงาน เช่น วุฒิการศึกษา ตำแหน่ง หัวข้อวิจัย โครงการ งานที่ปรึกษา หนังสือ งานแปล หรือรางวัล เลือกหัวข้อย่อยเพื่อกำหนดว่าจะแสดงในหน้าใด
  section | หัวข้อย่อย | หัวข้อที่รายการนี้จะแสดงอยู่ด้านล่าง และเป็นตัวกำหนดหน้าที่แสดงด้วย (เช่น "Degrees" → หน้าการศึกษา) ผลงานตีพิมพ์และกิจกรรมมีรายการแยกต่างหาก
  title | ชื่อรายการ | ข้อความหลักของรายการ เช่น "Ph.D. in Social Development" หากเว้นว่างในอีกภาษา เว็บไซต์จะแสดงข้อความนี้แทน
  details | รายละเอียด | บรรทัดตัวอักษรสีเทาใต้ชื่อรายการ เช่น ชื่อสถาบันและสถานที่ ไม่เกิน 300 ตัวอักษร
  startYear | ปีที่เริ่ม | ปีคริสต์ศักราช (ค.ศ.) เช่น 2019 เว้นว่างได้สำหรับรายการที่ไม่มีปี เช่น หัวข้อวิจัยที่สนใจ
  endYear | ปีที่สิ้นสุด | ปีคริสต์ศักราช (ค.ศ.) เว้นว่างได้หากเป็นปีเดียว
  ongoing | ยังดำเนินอยู่ | ติ๊กเพื่อแสดงเป็น "ตั้งแต่ 2019" แทนช่วงปี
  dateText | ข้อความวันที่ (ไม่บังคับ) | ใช้เฉพาะกรณีวันที่ไม่ปกติ เช่น "2010 และ 2011" หากกรอกไว้ เว็บไซต์จะแสดงข้อความนี้แทนปีด้านบน
  link | ลิงก์ (ไม่บังคับ) | ลิงก์ไปยังเว็บไซต์ที่เกี่ยวข้อง ขึ้นต้นด้วย https:// จะแสดงลูกศร → ที่เปิดในแท็บใหม่
  sortOrder | ลำดับในหัวข้อย่อย | รายการจะเรียงจากปีล่าสุดก่อน ใช้ตัวเลขนี้เฉพาะเมื่อต้องการสลับลำดับรายการที่มีปีเดียวกัน (ตัวเลขน้อยแสดงก่อน)
## publications | ผลงานตีพิมพ์ | บทความวารสาร หนังสือ และบทในหนังสือ แสดงในหน้าผลงานตีพิมพ์ทางวิชาการ เรียงจากปีล่าสุด
  section | หัวข้อย่อย | หัวข้อในหน้าผลงานตีพิมพ์ เช่น "Journal Articles" หรือ "Books & Chapters"
  title | ชื่อผลงาน | ชื่อผลงานตามที่ตีพิมพ์ หากเว้นว่างในอีกภาษา เว็บไซต์จะแสดงชื่อนี้แทน
  authors | ผู้แต่ง | เขียนแบบเดียวกับในการอ้างอิง เช่น "Pongponrat, K., & Ishii, K."
  citation | วารสาร / สำนักพิมพ์ | แหล่งที่ตีพิมพ์ พร้อมปีที่ (volume) และเลขหน้า เช่น "Discover Sustainability, 7, 1421"
  year | ปีที่ตีพิมพ์ | ปีคริสต์ศักราช (ค.ศ.) เช่น 2026
  language | ภาษาของผลงาน | ภาษาที่ใช้เขียนผลงานชิ้นนี้
  indexing | ฐานข้อมูล/ควอไทล์ (ไม่บังคับ) | สำหรับบันทึกของคุณเอง ขณะนี้ยังไม่แสดงบนเว็บไซต์
  doi | DOI (ไม่บังคับ) | เช่น 10.1007/s43621-026-01421-9 สามารถวางลิงก์ doi.org แบบเต็มได้ ระบบจะตัดให้อัตโนมัติ และจะแสดงลูกศร → ไปยังบทความ
  url | ลิงก์เว็บ (ไม่บังคับ) | ใช้เมื่อไม่มี DOI เท่านั้น: ลิงก์หน้าเว็บของผลงาน ขึ้นต้นด้วย https://
  pdf | ไฟล์ PDF (ไม่บังคับ) | อัปโหลดเฉพาะเมื่อได้รับอนุญาตให้เผยแพร่ไฟล์ต่อสาธารณะ
  abstract | บทคัดย่อ (ไม่บังคับ) | เก็บไว้ใช้ภายหลัง ขณะนี้ยังไม่แสดงบนเว็บไซต์
  sortOrder | ลำดับภายในปีเดียวกัน | ผลงานจะเรียงจากปีล่าสุดก่อน ใช้ตัวเลขนี้เฉพาะเมื่อต้องการสลับลำดับผลงานในปีเดียวกัน (ตัวเลขน้อยแสดงก่อน)
## activities | กิจกรรม | การบรรยาย เวิร์กช็อป ปาฐกถา และการเสวนา แต่ละกิจกรรมมีหน้าของตัวเอง กิจกรรมล่าสุดจะแสดงในหน้าแรกในส่วน "Recent Activity"
  title | ชื่อกิจกรรม | เช่น "Safe City Innovator" หากเว้นว่างในอีกภาษา เว็บไซต์จะแสดงชื่อนี้แทน
  date | วันที่จัดกิจกรรม | วันที่จัดกิจกรรม รายการกิจกรรมจะเรียงตามวันที่นี้
  section | หัวข้อย่อย | หัวข้อในหน้างานที่ปรึกษาและการบรรยาย โดยปกติคือ "Lectures & Workshops"
  summary | คำอธิบายสั้น | ข้อความหนึ่งบรรทัดที่แสดงใต้ชื่อในรายการ เช่น "LEGO® SERIOUS PLAY® workshop" ไม่เกิน 160 ตัวอักษร
  subtitle | คำบรรยายรอง | บรรทัดใต้ชื่อในหน้ากิจกรรม เช่น "วงเสวนาในงาน Japanese Film Festival 2026" ไม่เกิน 200 ตัวอักษร
  body | เนื้อหา | เล่าว่าเป็นกิจกรรมอะไร ใครจัด และจัดที่ไหน หากเว้นว่างในอีกภาษา เว็บไซต์จะแสดงข้อความนี้พร้อมหมายเหตุสั้น ๆ ว่ามีเฉพาะภาษาเดียว
  images | รูปภาพ (ไม่บังคับ) | แสดงในหน้ากิจกรรมตามลำดับนี้ ลากเพื่อจัดลำดับใหม่ได้
  images.image | รูปภาพ | เลือกหรืออัปโหลดรูปภาพ คำอธิบายภาพ คำบรรยาย และเครดิต แก้ไขได้ในคลังสื่อ
  meta (tab) | การแสดงผลบน Google (SEO) | ไม่บังคับ ใช้กำหนดว่าหน้านี้จะแสดงอย่างไรใน Google และเมื่อแชร์ในโซเชียลมีเดีย หากเว้นว่างจะใช้ชื่อและคำอธิบายสั้นแทน
  slug | ชื่อในลิงก์ (slug) | ส่วนท้ายของลิงก์หน้าเว็บ เช่น /activities/safe-city-innovator ระบบสร้างให้อัตโนมัติจากชื่อภาษาอังกฤษ ใช้ได้เฉพาะตัวอักษร a–z ตัวเลข และ "-" หากแก้ไขหลังเผยแพร่แล้ว ลิงก์เดิมที่เคยแชร์ไว้จะใช้ไม่ได้
  publishedAt | วันที่เผยแพร่ครั้งแรก | ระบบกรอกให้อัตโนมัติเมื่อเผยแพร่ครั้งแรก หน้าแรกจะแสดงกิจกรรมที่เผยแพร่ล่าสุด
## media | คลังสื่อ | รูปภาพและไฟล์ PDF ทั้งหมดที่ใช้บนเว็บไซต์ ทุกรูปต้องมีคำอธิบายสั้น ๆ สำหรับผู้ที่มองไม่เห็นภาพ
  alt | คำอธิบายภาพ (alt text) | อธิบายสิ่งที่อยู่ในภาพหนึ่งประโยค เช่น "กาญจน์นภาบรรยายในเวิร์กช็อปที่กรุงเทพฯ" โปรแกรมอ่านหน้าจอจะอ่านข้อความนี้ให้ผู้พิการทางสายตาฟัง หากเป็นไฟล์ PDF ให้ใส่ชื่อเอกสาร
  caption | คำบรรยายภาพ (ไม่บังคับ) | แสดงใต้ภาพ เช่น ในหน้าแกลเลอรี
  credit | เครดิตภาพ (ไม่บังคับ) | ผู้ถ่ายหรือเจ้าของภาพ เช่น "Photo: Thammasat University" ใช้ข้อความเดียวกันทั้งสองภาษา
## users | ผู้ใช้ | บัญชีที่เข้าสู่ระบบจัดการเว็บไซต์นี้ได้ เปลี่ยนภาษาของหน้าจัดการ (English / ไทย) ได้ที่การตั้งค่าบัญชีของคุณ
  name | ชื่อ | แสดงเฉพาะในหน้าจัดการเท่านั้น
## profile | ข้อมูลส่วนตัว | ชื่อ รูปถ่าย คำแนะนำตัวสั้น ๆ ประวัติ และช่องทางติดต่อ ใช้ในทุกหน้า หน้าแรก และหน้าเกี่ยวกับฉัน
  name | ชื่อ-นามสกุล | แสดงในแถบเมนูด้านข้าง หน้าแรก หน้าเกี่ยวกับฉัน และส่วนท้ายของเว็บไซต์
  honorific | ตำแหน่งทางวิชาการ | บรรทัดเล็กเหนือชื่อในหน้าแรก เช่น "รองศาสตราจารย์ ดร."
  affiliation | สังกัด | บรรทัดด้านบนของทุกหน้า เช่น "วิทยาลัยนวัตกรรม มหาวิทยาลัยธรรมศาสตร์"
  tagline | คำแนะนำตัว (หน้าแรก) | หนึ่งถึงสองประโยคใต้ชื่อในหน้าแรก ไม่เกิน 220 ตัวอักษร
  portrait | รูปถ่าย | แสดงในหน้าแรกและหน้าเกี่ยวกับฉัน แนะนำให้ใช้ภาพแนวตั้ง
  roleLine | ตำแหน่ง (หน้าเกี่ยวกับฉัน) | บรรทัดใต้ชื่อในหน้าเกี่ยวกับฉัน เช่น ตำแหน่งและวิทยาลัย ไม่เกิน 200 ตัวอักษร
  biography | ประวัติ | ส่วนประวัติในหน้าเกี่ยวกับฉัน ได้สูงสุด 8 ส่วน แต่ละส่วนมีหัวข้อได้ (ไม่บังคับ) ลากเพื่อจัดลำดับใหม่ได้
  biography.heading | หัวข้อ (ไม่บังคับ) | หัวข้อสั้น ๆ ของส่วนนี้
  biography.text | ข้อความ | ข้อความหนึ่งย่อหน้า
  contacts | ช่องทางติดต่อ | ส่วนติดต่อในหน้าเกี่ยวกับฉัน เช่น อีเมล ที่ทำงาน ORCID หรือ Google Scholar
  contacts.label | ชื่อช่องทาง | เช่น "Email" หรือ "Google Scholar"
  contacts.value | ข้อความที่แสดง | ข้อความที่ผู้เข้าชมเห็น เช่น ที่อยู่อีเมล ใช้ข้อความเดียวกันทั้งสองภาษา
  contacts.url | ลิงก์ (ไม่บังคับ) | ทำให้คลิกข้อความได้: ใช้ mailto:name@example.com สำหรับอีเมล หรือ https://… สำหรับเว็บไซต์
  footerEmail | อีเมลส่วนท้าย | อีเมลที่แสดงใต้ชื่อด้านล่างของทุกหน้า
  cv | ไฟล์ CV (ไม่บังคับ) | ไฟล์ PDF ของ CV แยกตามภาษา เก็บไว้ใช้ภายหลัง ขณะนี้ยังไม่แสดงบนเว็บไซต์
## home-page | หน้าแรก | เลือกผลงานที่จะแสดงเด่นในหน้าแรก ส่วนชื่อ รูปถ่าย และคำแนะนำตัว แก้ไขได้ที่ข้อมูลส่วนตัว
  selectedWork | ผลงานเด่น (Selected Work) | ได้สูงสุด 6 รายการ แสดงตามลำดับนี้ ลากเพื่อจัดลำดับใหม่ได้ แต่ละรายการจะลิงก์ไปยังตำแหน่งของรายการนั้นบนเว็บไซต์
  selectedWork.item | ผลงาน | เลือกผลงานตีพิมพ์ รายการประวัติผลงาน (เช่น โครงการหรือหนังสือ) หรือกิจกรรม เว็บไซต์จะแสดงเฉพาะรายการที่เผยแพร่แล้ว
  selectedWork.label | บรรทัดเล็ก (ไม่บังคับ) | ใช้แทนบรรทัดสีเทาอัตโนมัติใต้ชื่อ เช่น "Publication · Discover Sustainability, 2026" เว้นว่างเพื่อใช้ข้อความอัตโนมัติ
  recentActivityCount | จำนวนกิจกรรมล่าสุด | จำนวนกิจกรรมที่เผยแพร่ล่าสุดที่จะแสดงในส่วน "Recent Activity" (1–6)
## page-texts | ข้อความประจำหน้า | ชื่อและคำนำสั้น ๆ ของแต่ละหน้า เมนูใช้ชื่อเหล่านี้ เลือกแท็บของหน้าที่ต้องการด้านล่าง
  title | ชื่อหน้า | หัวข้อใหญ่ของหน้า และใช้เป็นชื่อในเมนูด้วย ตามแบบของเว็บไซต์ ชื่อหน้าใช้ภาษาอังกฤษทั้งสองภาษา ให้คัดลอกชื่อภาษาอังกฤษมาใส่ในฉบับภาษาไทย เว้นแต่ต้องการใช้ชื่อภาษาไทย
  intro | คำนำ (ไม่บังคับ) | ข้อความสั้น ๆ ใต้ชื่อหน้า
  showInMenu | แสดงในเมนู | เอาเครื่องหมายออกเพื่อซ่อนหน้านี้จากเมนู Contents (หน้านั้นยังเปิดดูได้ตามปกติ)
## gallery | แกลเลอรี | รูปภาพในหน้าแกลเลอรี หากยังไม่มีรูป หน้าเว็บจะแจ้งว่ายังไม่มีการเผยแพร่รูปภาพ
  photos | รูปภาพ | แสดงตามลำดับนี้ ลากเพื่อจัดลำดับใหม่ได้
  photos.image | รูปภาพ | เลือกหรืออัปโหลดรูปภาพ คำบรรยายภาพและเครดิตแก้ไขได้ในคลังสื่อ
## hopefullyhope | โครงการ HopefullyHope | หน้าโครงการ HopefullyHope หากยังไม่มีเนื้อหา หน้าเว็บจะแจ้งว่ารายละเอียดโครงการจะตามมาเร็ว ๆ นี้
  body | เนื้อหา | รายละเอียดเกี่ยวกับโครงการ หากเว้นว่างในอีกภาษา เว็บไซต์จะแสดงข้อความนี้แทน
  images | รูปภาพ (ไม่บังคับ) | แสดงในหน้าตามลำดับนี้ ลากเพื่อจัดลำดับใหม่ได้
  images.image | รูปภาพ | เลือกหรืออัปโหลดรูปภาพ คำบรรยายภาพและเครดิตแก้ไขได้ในคลังสื่อ
## site-settings | ตั้งค่าเว็บไซต์ | ชื่อเว็บไซต์ คำอธิบายสำหรับ Google รูปสำหรับการแชร์ และรูปแบบปีในภาษาไทย การเปลี่ยนแปลงมีผลทันทีเมื่อกดบันทึก
  siteTitle | ชื่อเว็บไซต์ | แสดงในแท็บของเบราว์เซอร์และในผลการค้นหาของ Google ต่อท้ายชื่อหน้า
  siteDescription | คำอธิบายสำหรับ Google | หนึ่งถึงสองประโยคเกี่ยวกับเว็บไซต์ แสดงในผลการค้นหาของ Google เมื่อหน้านั้นไม่มีคำอธิบายของตัวเอง
  ogImage | รูปสำหรับการแชร์ | แสดงเมื่อมีการแชร์หน้าเว็บในโซเชียลมีเดียหรือแอปแชท ควรเป็นภาพแนวนอน ขนาดประมาณ 1200 × 630 พิกเซล
  thaiCalendar | รูปแบบปีในฉบับภาษาไทย | รูปแบบวันที่และปีในหน้าภาษาไทย หน้าภาษาอังกฤษใช้ ค.ศ. เสมอ ส่วนการกรอกข้อมูลให้ใช้ปี ค.ศ. ทุกครั้ง
```

## Other admin text
- Admin dashboard welcome — `src/components/AdminWelcome/index.tsx`
- Validation messages — `src/fields/validate.ts`
- `AdminBar.dashboard` = "แดชบอร์ด"

## Site UI strings (T-001 — `src/i18n/messages/th.json`)
- `LocaleSwitcher.label` "เลือกภาษา", `switchTo` "เปลี่ยนเป็น{language}", `Languages` "ภาษาไทย" / "ภาษาอังกฤษ"
- `NotFound.title` "ไม่พบหน้าที่ต้องการ", `NotFound.description` "หน้าที่คุณค้นหาไม่มีอยู่หรือถูกย้ายไปแล้ว"
- `Common.since` "ตั้งแต่ {year}"

## Seed content (T-006 — `src/seed/content.ts`)
Almost all Thai text is copied from the approved Figma frames or the professor's CV (years converted from B.E. to A.D.).
The Thai below was written or adapted by AI and needs a native review; English text in the seed is also AI-written where
the CV only has Thai (not listed here).

```text
## Written by AI (no Thai in Figma or the CV)
pageTexts.creative-projects.intro | งานสร้างสรรค์ด้านวรรณกรรมและงานภัณฑารักษ์
pageTexts.curating.intro | โครงการด้านงานภัณฑารักษ์และการจัดนิทรรศการ
siteSettings.siteDescription | เว็บไซต์ส่วนตัวด้านวิชาการของ รศ. ดร.กาญจน์นภา พงศ์พนรัตน์ เชี่ยวชาญ วิทยาลัยนวัตกรรม มหาวิทยาลัยธรรมศาสตร์ งานวิจัย ผลงานตีพิมพ์ งานที่ปรึกษา และงานสร้างสรรค์
profile.portrait.alt | ภาพถ่ายบุคคลของ รศ. ดร.กาญจน์นภา พงศ์พนรัตน์ เชี่ยวชาญ
entry "Sustainable tourism" (research interest) | การท่องเที่ยวอย่างยั่งยืน | การวางแผนเพื่อการพัฒนาอย่างยั่งยืนและการท่องเที่ยวอย่างยั่งยืน
entry "Social innovation and service innovation" (research interest) | นวัตกรรมเชิงสังคมและนวัตกรรมการบริการ | สังคมวิทยา การวิเคราะห์ผลกระทบและความเปราะบางเชิงสังคม และนวัตกรรมการบริการเพื่อการพัฒนา

## Adapted by AI from the CV text (activities: titles stay as in the CV; summary, subtitle and body are new)
activity joint-taskforce-human-trafficking-2025 (summary, subtitle, body — Thai)
activity bridging-disaster-knowledge-and-hope-tourism (summary, subtitle, body)
activity thailand-green-city-network-2025 (summary, subtitle, body)
activity intelligence-analyst-training-2025 (summary, subtitle, body)
activity disaster-stories-along-the-3-11-densho-road (summary, subtitle, body)
activity bridging-research-and-practical-tsunami-disaster-mitigation (summary, subtitle, body)

## Detail lines (grey line under an entry title) reworded from the CV
Education: PhD "สถาบันเทคโนโลยีแห่งเอเชีย · วิทยานิพนธ์: …"
Experience: thesis advisor (university list), MM-THM director title, faculty council member, MUIC lecturer title
Consultancy: Senate adviser, NSC working group, Rajabhat council, Kalayanivadhana adviser, Thai Museum Day, B MARK, food tourism research team, Culture 21, UNESCO webinar, BCG in Tourism, COP Contest, TAT Skill Factory, TAT digital plan, Circular Economy, RESCOAST 2018, Berkeley research mentor, southern-border youth organisation adviser, intelligence-officer courses
Research: JSPS ("นักวิจัยร่วม"), Samui / Krabi monitoring projects, SCG-PAPER, Tsunami social vulnerability (Kyoto), Volunteer tourism, SEI Asia Centre

## Doubtful wording in the CV text (checked by guess — please confirm with the professor)
publication 2019 Veridian E-Journal: "…ความเปราะบางทางสังคมของเยาวชนต่อการติดการพนัน" (PDF text read "เวชน"; assumed "เยาวชน"); "สาขามนุษยศาสตร์" (PDF "มนุษย์ศาสตร์")
publication 2020 Srinakharinwirot: "ตำบลแม่ตาว อำเภอแม่สอด" (PDF had stray spaces: "ตำ บล", "อำ เภอ"); "(มกราคม–มิถุนายน)" (PDF "มิถุนาย")
```

## T-012/T-013 (written by AI)
- `ActivityDetail.availableOnly` = "มีเฉพาะ{language}" (with ภาษาไทย / ภาษาอังกฤษ)
- `Media.credit` = "ภาพ: {credit}"
- `CreativeProjects.viewAll` left in English ("View all") like other UI labels in the design (ADR-016)
- `NotFound.*` Thai text existed from T-001 (ไม่พบหน้าที่ต้องการ / หน้าที่คุณค้นหาไม่มีอยู่หรือถูกย้ายไปแล้ว)

## T-031 admin polish (written by AI — `src/fields/validate.ts`, `src/i18n/payload.ts`, `src/hooks/mediaInUse.ts`, `src/components/AdminWelcome`, `src/components/AdminTitleCell`, collection descriptions)
- Title/authors message: "กรุณากรอกชื่อเป็นภาษาไทยหรือภาษาอังกฤษ (อย่างใดอย่างหนึ่งก็เพียงพอ)" and "กรุณากรอกชื่อผู้แต่งเป็นภาษาไทยหรือภาษาอังกฤษ …"
- Title/authors field help suffix: "ต้องกรอกอย่างน้อยหนึ่งภาษา (ไทยหรืออังกฤษ)"
- Year range: "ปีที่สิ้นสุดอยู่ก่อนปีที่เริ่มต้น กรุณาตรวจสอบปีทั้งสองช่อง ปีที่สิ้นสุดต้องเป็นปีเดียวกับหรือหลังปีที่เริ่มต้น"
- dateText help: "… ให้เขียนปีเป็น ค.ศ. ฉบับภาษาไทยจะแปลงเป็น พ.ศ. ให้เมื่อเปิดใช้ปฏิทินพุทธ"
- Media in use: "ไม่สามารถลบไฟล์นี้ได้ เพราะยังถูกใช้อยู่ใน: … กรุณาเปลี่ยนหรือเอารูปนี้ออกจากที่เหล่านั้นก่อน แล้วจึงลบไฟล์"; place names: ข้อมูลส่วนตัว, แกลเลอรี, โครงการ HopefullyHope, การตั้งค่าเว็บไซต์ (รูปสำหรับการแชร์), กิจกรรม, ผลงานตีพิมพ์
- Payload UI overrides (replace Payload's "สถานที่/ตำแหน่งที่ตั้ง" for "locale"): "เผยแพร่เฉพาะฉบับ {{locale}}", "เผยแพร่ทั้งสองภาษา", "ยกเลิกการเผยแพร่เฉพาะฉบับ {{locale}}", confirmation "คุณกำลังจะยกเลิกการเผยแพร่เฉพาะฉบับ {{locale}} ภาษาอื่นจะไม่เปลี่ยนแปลง คุณแน่ใจไหม?", "ทั้งสองภาษา", "ภาษา", "คัดลอกไปยังภาษา", "เผยแพร่ในภาษา", "ภาษาที่เลือก", "เลือกภาษาที่จะคัดลอกไป", "ไม่สามารถคัดลอกไปยังภาษาเดียวกันได้"
- Admin welcome publish help: "ปุ่มเผยแพร่: "เผยแพร่เฉพาะฉบับ [ภาษา]" จะเผยแพร่เฉพาะภาษาที่กำลังแก้ไขอยู่ … "เผยแพร่ทั้งสองภาษา" (ในเมนูของปุ่ม) …"
- Admin list: placeholder "<ไม่มีชื่อ>" when an item has no title in any language
- (T-031 fix round) Media `alt` help suffix: "ต้องกรอกอย่างน้อยหนึ่งภาษา (ไทยหรืออังกฤษ) หากเว้นว่างอีกภาษา เว็บไซต์จะแสดงข้อความของอีกภาษาแทน"; message "กรุณากรอกคำอธิบายภาพเป็นภาษาไทยหรือภาษาอังกฤษ (อย่างใดอย่างหนึ่งก็เพียงพอ)"
