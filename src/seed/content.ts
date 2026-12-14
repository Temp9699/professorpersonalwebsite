/**
 * Real content from the professor's CV (`content-import/cv.pdf`) and the approved Figma frames
 * (ADR-017). Years are Gregorian (CV years are Buddhist Era minus 543). Contact details and the
 * portrait are NOT here: they come from the gitignored `content-import/private.json`.
 *
 * Language rules (ADR-016): titles of WORKS (publications, books, projects, talks) stay in their
 * source language — only that locale is filled and the other locale falls back to it. Titles of
 * positions, degrees and headings are given in both languages. Non-title text (intros, detail
 * lines, summaries, biography) is given in both languages; the Thai that was not in Figma or the
 * CV is listed in docs/thai-review.md.
 */
import type { SectionPageKey, TextPageKey } from '@/utilities/pages'

export type Bi = { en?: string; th?: string }

/* ---------------------------------------------------------------- sections */

export type SectionSeed = { page: SectionPageKey; title: string; sortOrder: number }

export const sections: SectionSeed[] = [
  { page: 'education', title: 'Degrees', sortOrder: 10 },
  { page: 'education', title: 'Professional Development', sortOrder: 20 },
  { page: 'experience', title: 'Thammasat University', sortOrder: 10 },
  { page: 'experience', title: 'Visiting Research', sortOrder: 20 },
  { page: 'experience', title: 'Mahidol University International College', sortOrder: 30 },
  { page: 'research', title: 'Research Interests', sortOrder: 10 },
  { page: 'research', title: 'Selected Projects', sortOrder: 20 },
  { page: 'consultancy', title: 'Lectures & Workshops', sortOrder: 10 },
  { page: 'consultancy', title: 'Consultancy', sortOrder: 20 },
  { page: 'publications', title: 'Journal Articles', sortOrder: 10 },
  { page: 'publications', title: 'Books & Chapters', sortOrder: 20 },
  { page: 'literature', title: 'Original Writing', sortOrder: 10 },
  { page: 'literature', title: 'Translations', sortOrder: 20 },
  { page: 'curating', title: 'Selected Curating', sortOrder: 10 },
  { page: 'awards', title: 'Research', sortOrder: 10 },
  { page: 'awards', title: 'Awarded Literature', sortOrder: 20 },
]

/** Key used to point at a section: `page:Title`. */
export const sectionKey = (page: string, title: string) => `${page}:${title}`

/* ----------------------------------------------------------------- entries */

export type EntrySeed = {
  section: string
  title: Bi
  details?: Bi
  startYear?: number
  endYear?: number
  ongoing?: boolean
  dateText?: Bi
  sortOrder?: number
}

const edu = (title: Bi, details: Bi, startYear: number, sortOrder: number): EntrySeed => ({
  section: sectionKey('education', 'Degrees'),
  title,
  details,
  startYear,
  sortOrder,
})

const TU: Bi = {
  en: 'College of Innovation, Thammasat University',
  th: 'วิทยาลัยนวัตกรรม มหาวิทยาลัยธรรมศาสตร์',
}
const MUIC: Bi = {
  en: 'Mahidol University International College (MUIC)',
  th: 'วิทยาลัยนานาชาติ มหาวิทยาลัยมหิดล (MUIC)',
}
const DEQP: Bi = {
  en: 'Department of Environmental Quality Promotion',
  th: 'กรมส่งเสริมคุณภาพสิ่งแวดล้อม',
}

const exp = sectionKey('experience', 'Thammasat University')
const visiting = sectionKey('experience', 'Visiting Research')
const muic = sectionKey('experience', 'Mahidol University International College')
const projects = sectionKey('research', 'Selected Projects')
const interests = sectionKey('research', 'Research Interests')
const consultancy = sectionKey('consultancy', 'Consultancy')
const curating = sectionKey('curating', 'Selected Curating')

export const entries: EntrySeed[] = [
  /* Education → Degrees (Figma wording) */
  edu(
    {
      en: 'Ph.D. in Regional and Rural Development Planning',
      th: 'ดุษฎีบัณฑิต · การวางแผนเพื่อการพัฒนาภูมิภาคและชนบท',
    },
    {
      en: 'Asian Institute of Technology, Thailand. Dissertation: “Community Participation in Local Tourism Development Planning: A Case Study of Koh Samui, Surat Thani Province”',
      th: 'สถาบันเทคโนโลยีแห่งเอเชีย · วิทยานิพนธ์: “Community Participation in Local Tourism Development Planning: A Case Study of Koh Samui, Surat Thani Province”',
    },
    2007,
    10,
  ),
  edu(
    { en: 'M.D.A. in Development Administration', th: 'มหาบัณฑิต · การบริหารเพื่อการพัฒนา' },
    { en: 'Western Michigan University, USA', th: 'Western Michigan University สหรัฐอเมริกา' },
    2002,
    10,
  ),
  edu(
    {
      en: 'B.A. in Political Science (International Relations)',
      th: 'รัฐศาสตรบัณฑิต · การระหว่างประเทศ',
    },
    { en: 'Thammasat University', th: 'มหาวิทยาลัยธรรมศาสตร์' },
    1998,
    10,
  ),
  {
    section: sectionKey('education', 'Professional Development'),
    title: { en: 'Design Thinking for a Greater Good: Innovation in the Social Sector' },
    details: {
      en: 'Darden School of Business, University of Virginia · Online course',
      th: 'Darden School of Business, University of Virginia · หลักสูตรออนไลน์',
    },
    startYear: 2020,
  },

  /* Academic Experience → Thammasat University */
  {
    section: exp,
    title: {
      en: 'Director, Service Innovation Program (International Program)',
      th: 'ผู้อำนวยการหลักสูตรนวัตกรรมการบริการ (หลักสูตรนานาชาติ)',
    },
    details: TU,
    startYear: 2019,
    ongoing: true,
    sortOrder: 10,
  },
  {
    section: exp,
    title: {
      en: 'Thesis advisor and examiner (Master’s and doctoral)',
      th: 'อาจารย์ที่ปรึกษา/กรรมการสอบ/ประธานกรรมการสอบวิทยานิพนธ์ระดับมหาบัณฑิตและดุษฎีบัณฑิต',
    },
    details: {
      en: 'Thammasat University, Chulalongkorn University, Mahidol University, Silpakorn University, University of Phayao, Kasetsart University and Mahasarakham University',
      th: 'มหาวิทยาลัยธรรมศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย มหาวิทยาลัยมหิดล มหาวิทยาลัยศิลปากร มหาวิทยาลัยพะเยา มหาวิทยาลัยเกษตรศาสตร์ และมหาวิทยาลัยมหาสารคาม',
    },
    startYear: 2019,
    ongoing: true,
    sortOrder: 20,
  },
  {
    section: exp,
    title: { en: 'Deputy Dean for Academic Affairs', th: 'รองคณบดีฝ่ายวิชาการ' },
    details: TU,
    startYear: 2013,
    endYear: 2017,
  },
  {
    section: exp,
    title: {
      en: 'Lecturer, Service Innovation Program',
      th: 'อาจารย์ประจำหลักสูตรนวัตกรรมการบริการ',
    },
    details: TU,
    startYear: 2012,
    ongoing: true,
  },

  /* Academic Experience → Visiting Research */
  {
    section: visiting,
    title: { en: 'Tohoku University' },
    details: {
      en: 'Japan Studies Program (short-term research fellowship), The Japan Foundation',
      th: 'ทุน Japan Studies Program, The Japan Foundation',
    },
    startYear: 2024,
  },
  {
    section: visiting,
    title: { en: 'The University of Tokyo' },
    details: {
      en: 'Institute for Advanced Studies on Asia',
      th: 'Institute for Advanced Studies on Asia',
    },
    startYear: 2018,
  },
  {
    section: visiting,
    title: { en: 'Kyoto University' },
    details: { en: 'Center for Southeast Asian Studies', th: 'Center for Southeast Asian Studies' },
    startYear: 2013,
  },
  {
    section: visiting,
    title: { en: 'University of North Texas' },
    details: {
      en: 'College of Merchandising, Hospitality & Tourism, Denton, USA',
      th: 'College of Merchandising, Hospitality & Tourism, Denton, USA',
    },
    startYear: 2010,
  },

  /* Academic Experience → Mahidol University International College */
  {
    section: muic,
    title: {
      en: 'Director, Master of Management in Tourism and Hospitality Management (MM-THM)',
      th: 'ผู้อำนวยการหลักสูตรปริญญาโท Master of Management in Tourism and Hospitality Management (MM-THM)',
    },
    details: MUIC,
    startYear: 2010,
    endYear: 2012,
    sortOrder: 10,
  },
  {
    section: muic,
    title: {
      en: 'Member, Faculty Council (MUIC representative)',
      th: 'สมาชิกสภาคณาจารย์ ตัวแทนจากวิทยาลัยนานาชาติ',
    },
    details: { en: 'Mahidol University', th: 'มหาวิทยาลัยมหิดล' },
    startYear: 2010,
    endYear: 2012,
    sortOrder: 20,
  },
  {
    section: muic,
    title: {
      en: 'Lecturer, Tourism and Hospitality Management Program',
      th: 'อาจารย์ประจำ หลักสูตร Tourism and Hospitality Management',
    },
    details: MUIC,
    startYear: 2008,
    endYear: 2012,
  },

  /* Research & Projects → Research Interests (first two as in Figma) */
  {
    section: interests,
    title: { en: 'Participation and social development', th: 'การมีส่วนร่วมและการพัฒนาสังคม' },
    details: {
      en: 'Community participation, social responsibility and innovation for development',
      th: 'การมีส่วนร่วมของชุมชน ความรับผิดชอบต่อสังคม และนวัตกรรมเพื่อการพัฒนา',
    },
    sortOrder: 10,
  },
  {
    section: interests,
    title: { en: 'Disaster and recovery', th: 'ภัยพิบัติและการฟื้นตัว' },
    details: {
      en: 'Social vulnerability, disaster tourism and planning for sustainability',
      th: 'ความเปราะบางทางสังคม การท่องเที่ยวเชิงภัยพิบัติ และการวางแผนเพื่อความยั่งยืน',
    },
    sortOrder: 20,
  },
  {
    section: interests,
    title: { en: 'Sustainable tourism', th: 'การท่องเที่ยวอย่างยั่งยืน' },
    details: {
      en: 'Sustainable development planning and sustainable tourism',
      th: 'การวางแผนเพื่อการพัฒนาอย่างยั่งยืนและการท่องเที่ยวอย่างยั่งยืน',
    },
    sortOrder: 30,
  },
  {
    section: interests,
    title: {
      en: 'Social innovation and service innovation',
      th: 'นวัตกรรมเชิงสังคมและนวัตกรรมการบริการ',
    },
    details: {
      en: 'Sociology, social impact and vulnerability assessment, and service innovation for development',
      th: 'สังคมวิทยา การวิเคราะห์ผลกระทบและความเปราะบางเชิงสังคม และนวัตกรรมการบริการเพื่อการพัฒนา',
    },
    sortOrder: 40,
  },

  /* Research & Projects → Selected Projects */
  {
    section: projects,
    title: {
      en: 'Bridging Disaster Knowledge and Hope Tourism: Learning Experiences from Tohoku Region',
    },
    details: {
      en: 'Funded by The Sumitomo Foundation (Fiscal Year 2025 Grant for Japan-Related Research Projects)',
      th: 'ทุน The Sumitomo Foundation',
    },
    startYear: 2026,
    endYear: 2027,
    sortOrder: 10,
  },
  {
    section: projects,
    title: {
      en: 'Developing an Analytical Framework for Multi-Background Approaches to Migration in East and Southeast Asia',
    },
    details: {
      en: 'JSPS International Joint Research Project · Co-investigator',
      th: 'JSPS International Joint Research Project · นักวิจัยร่วม',
    },
    startYear: 2026,
    endYear: 2028,
    sortOrder: 20,
  },
  {
    section: projects,
    title: {
      en: 'Youth Gambling: Determinants, Vulnerabilities and Social Impacts',
      th: 'เยาวชนกับการพนัน: ปัจจัยเสี่ยง ความเปราะบางและผลกระทบทางสังคม',
    },
    details: {
      en: 'Funded by the Thai Health Promotion Foundation through the Gambling Studies Center, Chulalongkorn University',
      th: 'สนับสนุนโดย สสส. ผ่านศูนย์ศึกษาปัญหาการพนัน จุฬาลงกรณ์มหาวิทยาลัย',
    },
    startYear: 2016,
    sortOrder: 10,
  },
  {
    section: projects,
    title: {
      th: 'โครงการติดตามประเมินผลการเสริมสร้างความตระหนักรู้ด้านการผลิตและบริโภคอย่างยั่งยืนในระดับท้องถิ่น เทศบาลเมืองกระบี่',
    },
    details: {
      en: 'Project leader · Department of Environmental Quality Promotion',
      th: 'หัวหน้าโครงการ · กรมส่งเสริมคุณภาพสิ่งแวดล้อม',
    },
    startYear: 2016,
    sortOrder: 20,
  },
  {
    section: projects,
    title: {
      th: 'โครงการติดตามประเมินผลการเสริมสร้างความตระหนักรู้ด้านการผลิตและบริโภคอย่างยั่งยืนในระดับท้องถิ่น เทศบาลนครเกาะสมุย',
    },
    details: {
      en: 'Project leader · Department of Environmental Quality Promotion',
      th: 'หัวหน้าโครงการ · กรมส่งเสริมคุณภาพสิ่งแวดล้อม',
    },
    startYear: 2015,
  },
  {
    section: projects,
    title: { en: 'Social Vulnerability of Marginalized Population in Tsunami Disaster, Japan' },
    details: {
      en: 'Funded by the Japanese government through an international research cooperation programme and CSEAS, Kyoto University',
      th: 'ทุนสนับสนุนจากรัฐบาลญี่ปุ่นผ่านโครงการความร่วมมือวิจัยระหว่างประเทศ และ CSEAS, Kyoto University',
    },
    startYear: 2013,
    endYear: 2014,
    sortOrder: 10,
  },
  {
    section: projects,
    title: { en: 'Volunteer Tourism: Students University Perceptions' },
    details: {
      en: 'Funded by the College of Innovation, Thammasat University',
      th: 'ทุนสนับสนุนจากวิทยาลัยนวัตกรรม มหาวิทยาลัยธรรมศาสตร์',
    },
    startYear: 2013,
    sortOrder: 20,
  },
  {
    section: projects,
    title: {
      th: 'โครงการวิจัยการศึกษาผู้มีส่วนเกี่ยวข้องและการมีส่วนร่วมรับผิดชอบทางสังคม (Stakeholder Engagement)',
    },
    details: {
      en: 'Project leader · Funded by SCG-PAPER',
      th: 'หัวหน้าโครงการ · ทุนสนับสนุนจาก SCG-PAPER',
    },
    startYear: 2012,
  },
  {
    section: projects,
    title: {
      en: 'Sustainable Recovery and Tourism Resilience Building in the Tsunami Affected Region under Risk, Livelihoods and Vulnerability Program for Thailand and Sri Lanka',
    },
    details: {
      en: 'Researcher, Stockholm Environment Institute (Asia Centre)',
      th: 'นักวิจัย สถาบันสิ่งแวดล้อมสตอร์คโฮม (Stockholm Environment Institute-Asia Centre)',
    },
    startYear: 2007,
    endYear: 2008,
  },

  /* Consultancy → Consultancy (roles and training; Figma shows the first two) */
  {
    section: consultancy,
    title: { en: 'Music Industry Nexus' },
    details: {
      en: 'Project advisor · Network to promote cooperation and drive the music industry · Kalayanivadhana Music Institute',
      th: 'โครงการพัฒนาเครือข่ายส่งเสริมความร่วมมือและขับเคลื่อนอุตสาหกรรมดนตรี · สถาบันดนตรีกัลยาณิวัฒนา',
    },
    startYear: 2025,
    ongoing: true,
    sortOrder: 10,
  },
  {
    section: consultancy,
    title: { th: 'โครงการพัฒนาเส้นทางท่องเที่ยวเรือสำราญในอนุภูมิภาค IMT-GT' },
    details: {
      en: 'Project advisor and tourism expert · Department of Tourism',
      th: 'ที่ปรึกษาโครงการและผู้เชี่ยวชาญด้านการท่องเที่ยว · กรมการท่องเที่ยว',
    },
    startYear: 2024,
    sortOrder: 10,
  },
  {
    section: consultancy,
    title: {
      en: 'Honorary Advisor, Senate Committee on Natural Resources and Environment',
      th: 'ที่ปรึกษากิตติมศักดิ์ประจำคณะกรรมาธิการทรัพยากรธรรมชาติและสิ่งแวดล้อม วุฒิสภา',
    },
    details: {
      en: 'Subcommittee on National Disaster Management (Senate Committee on Public Administration); adviser to the Subcommittee on Whole-System Water Management, Pollution and Environment',
      th: 'คณะอนุกรรมาธิการการจัดการภัยพิบัติระดับชาติ ภายใต้คณะกรรมาธิการบริหารราชการแผ่นดิน วุฒิสภา · ที่ปรึกษาคณะอนุกรรมาธิการการบริหารจัดการน้ำทั้งระบบ มลพิษและสิ่งแวดล้อม',
    },
    startYear: 2026,
    sortOrder: 10,
  },
  {
    section: consultancy,
    title: {
      en: 'Expert Member, Working Group on Youth Education for Security in the Southern Border Provinces',
      th: 'ผู้ทรงคุณวุฒิ คณะทำงานขับเคลื่อนงานการศึกษาเยาวชนเพื่อความมั่นคงในพื้นที่จังหวัดชายแดนภาคใต้',
    },
    details: {
      en: 'Southern Border Provinces and Multicultural Security Division, National Security Council',
      th: 'กองความมั่นคงจังหวัดชายแดนภาคใต้และชนต่างวัฒนธรรม สำนักงานสภาความมั่นคงแห่งชาติ',
    },
    startYear: 2026,
    sortOrder: 20,
  },
  {
    section: consultancy,
    title: {
      en: 'Expert Member, Academic Council, Songkhla Rajabhat University',
      th: 'ผู้ทรงคุณวุฒิ คณะกรรมการสภาวิชาการ มหาวิทยาลัยราชภัฏสงขลา',
    },
    details: { en: 'Songkhla Rajabhat University', th: 'มหาวิทยาลัยราชภัฏสงขลา' },
    startYear: 2025,
    endYear: 2027,
    sortOrder: 30,
  },
  {
    section: consultancy,
    title: {
      en: 'Advisor, Academic Service and Arts and Culture Plan',
      th: 'ที่ปรึกษาโครงการแผนบริการวิชาการและแผนทำนุบำรุงศิลปวัฒนธรรม',
    },
    details: { en: 'Kalayanivadhana Music Institute', th: 'สถาบันดนตรีกัลยาณิวัฒนา' },
    startYear: 2025,
    endYear: 2026,
    sortOrder: 40,
  },
  {
    section: consultancy,
    title: {
      th: 'เมื่อผจญภัย ให้พิพิธภัณฑ์เป็นความหวังนำทางเรา',
    },
    details: {
      en: 'Special lecture · Thai Museum Day 2025, National Museum',
      th: 'วิทยากรบรรยายพิเศษ · งาน Thai Museum Day 2568 ณ พิพิธภัณฑสถานแห่งชาติ',
    },
    startYear: 2025,
    sortOrder: 50,
  },
  {
    section: consultancy,
    title: {
      th: 'คณะกรรมการตรวจประเมินผลิตภัณฑ์และบริการจากความหลากหลายทางชีวภาพ (เครื่องหมาย B MARK)',
    },
    details: {
      en: 'Biodiversity-based Economy Development Office (BEDO), with the Environmental Research Institute, Chulalongkorn University',
      th: 'สำนักงานพัฒนาเศรษฐกิจจากฐานชีวภาพ (องค์กรมหาชน) โดยสถาบันวิจัยสิ่งแวดล้อมเพื่อความยั่งยืน จุฬาลงกรณ์มหาวิทยาลัย',
    },
    startYear: 2025,
    sortOrder: 60,
  },
  {
    section: consultancy,
    title: {
      th: 'โครงการศึกษาแนวทางส่งเสริมการท่องเที่ยวอาหารเพื่อเพิ่มมูลค่าการท่องเที่ยวของประเทศไทย กรณีศึกษาการเพิ่มมูลค่าในภูมิภาค',
    },
    details: {
      en: 'Research team · Tourism Authority of Thailand, by Perfect Link Consulting Group and Thailand Gastronomy Network',
      th: 'คณะนักวิจัย · การท่องเที่ยวแห่งประเทศไทย โดย Perfect Link Consulting Group และ Thailand Gastronomy Network',
    },
    startYear: 2024,
    sortOrder: 20,
  },
  {
    section: consultancy,
    title: {
      th: 'วัฒนธรรมไทยในศตวรรษที่ 21 รวมพลังชุมชนวัฒนธรรมขับเคลื่อนเป้าหมายการพัฒนาที่ยั่งยืน : Thailand Culture 21 Best Practice',
    },
    details: {
      en: 'Keynote speaker and discussion moderator · Department of Cultural Promotion',
      th: 'วิทยากรบรรยายหลักและผู้นำเสวนา · กรมส่งเสริมวัฒนธรรม',
    },
    startYear: 2024,
    sortOrder: 30,
  },
  {
    section: consultancy,
    title: {
      en: 'Community-based Travel Business Models in UNESCO Waterside Destinations: Innovation and Lessons Learned',
    },
    details: {
      en: 'Keynote speaker and panellist · UNESCO Webinar',
      th: 'วิทยากรบรรยายหลักและผู้ร่วมเสวนา · UNESCO Webinar',
    },
    startYear: 2023,
    sortOrder: 10,
  },
  {
    section: consultancy,
    title: { en: 'BCG in Tourism' },
    details: {
      en: 'Keynote speaker · SDGs Tourism training, Department of Tourism with UNDP',
      th: 'วิทยากรบรรยายหลัก · อบรม SDGs Tourism การยกระดับศักยภาพบุคลากรภาครัฐสู่การท่องเที่ยวอย่างยั่งยืน กรมการท่องเที่ยว ร่วมกับ UNDP',
    },
    startYear: 2023,
    sortOrder: 20,
  },
  {
    section: consultancy,
    title: { en: 'Sustainable Development Goals (SDGs) in Business Sector' },
    details: {
      en: 'Trainer · COP Contest 2022: Sustainable Working Life, Boon Rawd Brewery Co., Ltd.',
      th: 'วิทยากรฝึกอบรม · โครงการ COP Contest 2022: Sustainable Working Life บริษัท บุญรอด บริวเวอรี่ จำกัด',
    },
    startYear: 2022,
    sortOrder: 10,
  },
  {
    section: consultancy,
    title: {
      en: 'Enhancing Systematic Analytical Thinking: Think, Thoughts, Get Through, Major Development',
    },
    details: { en: 'Trainer', th: 'วิทยากรฝึกอบรม' },
    startYear: 2022,
    sortOrder: 20,
  },
  {
    section: consultancy,
    title: {
      en: 'Vice Chair, Subcommittee for Assessing Eco-Industrial Livable Cities',
      th: 'รองประธานคณะอนุกรรมการประเมินเมืองน่าอยู่คู่อุตสาหกรรมเชิงนิเวศ',
    },
    details: DEQP,
    startYear: 2022,
    sortOrder: 30,
  },
  {
    section: consultancy,
    title: {
      en: 'Special Lecturer, Intelligence Officer Courses',
      th: 'อาจารย์พิเศษ หลักสูตรนายทหารฝ่ายการข่าวร่วม/นายทหารวิทยาการการข่าว/นายทหารการวิเคราะห์ข่าว/การข่าวกรองทางยุทธศาสตร์',
    },
    details: {
      en: 'Security School, Security Centre, Royal Thai Armed Forces Headquarters',
      th: 'โรงเรียนรักษาความปลอดภัย ศูนย์รักษาความปลอดภัย กองบัญชาการกองทัพไทย',
    },
    startYear: 2021,
    ongoing: true,
    sortOrder: 40,
  },
  {
    section: consultancy,
    title: { en: 'TAT Skill Factory Module 12: Sustainability as New Normal' },
    details: {
      en: 'Lecturer · Tourism Authority of Thailand',
      th: 'วิทยากรบรรยาย · การท่องเที่ยวแห่งประเทศไทย',
    },
    startYear: 2020,
    sortOrder: 10,
  },
  {
    section: consultancy,
    title: {
      th: 'โครงการจัดทำแผนปฏิบัติการดิจิทัลของการท่องเที่ยวแห่งประเทศไทยระยะ 3 ปี (2563–2565)',
    },
    details: {
      en: 'Research team · Supported by the Tourism Authority of Thailand',
      th: 'คณะนักวิจัย · สนับสนุนโดย การท่องเที่ยวแห่งประเทศไทย',
    },
    startYear: 2020,
    endYear: 2022,
    sortOrder: 20,
  },
  {
    section: consultancy,
    title: {
      en: 'Research Mentor, Dissertation Workshop on “Religious & Cultural Heritage Amid Social & Environmental Change”',
      th: 'ผู้เชี่ยวชาญงานวิจัยด้านสังคมศาสตร์ (Research Mentor) · Dissertation Workshop on “Religious & Cultural Heritage Amid Social & Environmental Change”',
    },
    details: {
      en: 'Center for Japanese Studies, University of California, Berkeley, USA (26–29 March)',
      th: 'Center for Japanese Studies, University of California, Berkeley, USA (26–29 มีนาคม)',
    },
    startYear: 2019,
    sortOrder: 10,
  },
  {
    section: consultancy,
    title: {
      th: 'โครงการกระบวนการสร้างสรรค์ในการใช้ทรัพยากรอย่างยั่งยืนเพื่อสนับสนุนเศรษฐกิจหมุนเวียนอย่างแท้จริง (Circular Economy)',
    },
    details: {
      en: 'Assessment committee · With Kasetsart University and the Department of Environmental Quality Promotion; funded by ITAP, NSTDA',
      th: 'คณะกรรมการตรวจประเมิน · ร่วมกับมหาวิทยาลัยเกษตรศาสตร์ กรมส่งเสริมคุณภาพสิ่งแวดล้อม สนับสนุนงบประมาณโดย ITAP สวทช.',
    },
    startYear: 2019,
    ongoing: true,
    sortOrder: 20,
  },
  {
    section: consultancy,
    title: {
      en: 'Keynote Speaker, “Plans and Policies for Coastal Tourism Resilience”',
    },
    details: {
      en: 'Expert workshop at RESCOAST 2018, Yogyakarta, Indonesia (April) · Organised by the University of Kent',
      th: 'งาน RESCOAST 2018 เมืองยอกยาการ์ตา อินโดนีเซีย (เมษายน) · จัดโดย University of Kent',
    },
    startYear: 2018,
  },
  {
    section: consultancy,
    title: {
      en: 'Steering and Assessment Committee, Green Production Programme for Community Products',
      th: 'คณะกรรมการอำนวยการบริหาร/คณะกรรมการจัดทำเกณฑ์ประเมิน/คณะกรรมการตรวจประเมินโครงการส่งเสริมการผลิตที่เป็นมิตรกับสิ่งแวดล้อม สำหรับผลิตภัณฑ์ชุมชน (Green Production)',
    },
    details: DEQP,
    startYear: 2017,
    ongoing: true,
  },
  {
    section: consultancy,
    title: {
      th: 'ที่ปรึกษา “ต้นกล้าพันธุ์ใหม่ชายแดนใต้” องค์กรเยาวชนจิตสาธารณะ',
    },
    details: {
      en: 'Advisor · Public-minded youth organisation in the southern border provinces',
      th: 'ที่ปรึกษา · องค์กรเยาวชนจิตสาธารณะ ชายแดนภาคใต้',
    },
    startYear: 2023,
    ongoing: true,
    sortOrder: 50,
  },

  /* Literature */
  {
    section: sectionKey('literature', 'Original Writing'),
    title: { en: 'Let Hope Guide Us (ให้ความหวังนำทางเรา)', th: 'ให้ความหวังนำทางเรา' },
    details: {
      en: 'Literary non-fiction about people and communities after the tsunami · Baan Nangsu Publishing',
      th: 'วรรณกรรมกึ่งสารคดีว่าด้วยผู้คนและชุมชนหลังสึนามิ · สำนักพิมพ์บ้านหนังสือ',
    },
    startYear: 2019,
  },
  {
    section: sectionKey('literature', 'Original Writing'),
    title: { th: 'กระต่ายในพระจันทร์' },
    details: {
      en: 'Local tales, roots and perspectives on life · Praew Publishing',
      th: 'เรื่องเล่าท้องถิ่น รากเหง้า และแง่มุมชีวิต · แพรวสำนักพิมพ์',
    },
    startYear: 2016,
  },
  {
    section: sectionKey('literature', 'Translations'),
    title: { th: 'ถ้าแม่ฟังอยู่ โปรดรู้ว่าหนูคิดถึง' },
    details: {
      en: 'Translated from The Night Diary by Veera Hiranandani · Praew Youth Publishing',
      th: 'แปลจาก The Night Diary โดย Veera Hiranandani · แพรวเยาวชน',
    },
    startYear: 2020,
  },

  /* Curating */
  {
    section: curating,
    title: {
      en: 'Community Memory Exhibition',
      th: 'นิทรรศการความทรงจำชุมชน',
    },
    details: {
      en: 'Curated exhibition about local memory and disaster recovery',
      th: 'นิทรรศการเรื่องความทรงจำท้องถิ่นและการฟื้นตัวจากภัยพิบัติ',
    },
    startYear: 2025,
    sortOrder: 10,
  },
  {
    section: curating,
    title: {
      en: 'Living Heritage and Tourism',
      th: 'มรดกวัฒนธรรมและการท่องเที่ยว',
    },
    details: {
      en: 'Curated programme connecting cultural heritage with sustainable tourism',
      th: 'กิจกรรมภัณฑารักษ์เชื่อมโยงมรดกวัฒนธรรมกับการท่องเที่ยวอย่างยั่งยืน',
    },
    startYear: 2024,
    sortOrder: 20,
  },

  /* Awards */
  {
    section: sectionKey('awards', 'Research'),
    title: {
      en: 'Researcher Award for Bringing Distinction to Thammasat University',
      th: 'รางวัลนักวิจัยที่สร้างชื่อเสียงให้แก่มหาวิทยาลัยธรรมศาสตร์',
    },
    details: { en: 'Thammasat University', th: 'มหาวิทยาลัยธรรมศาสตร์' },
    startYear: 2017,
  },
  {
    section: sectionKey('awards', 'Research'),
    title: { en: 'Achievement Award for Outstanding Academic Research Receiving External Funding' },
    details: MUIC,
    startYear: 2011,
    dateText: { en: '2010 and 2011', th: '2010 และ 2011' },
    sortOrder: 10,
  },
  {
    section: sectionKey('awards', 'Research'),
    title: { en: 'Achievement Award for Outstanding Academic International Publication' },
    details: MUIC,
    startYear: 2011,
    sortOrder: 20,
  },
  {
    section: sectionKey('awards', 'Awarded Literature'),
    title: { en: 'Let Hope Guide Us (ให้ความหวังนำทางเรา)', th: 'ให้ความหวังนำทางเรา' },
    details: {
      en: 'Recommended book, general non-fiction · Seven Book Award',
      th: 'หนังสือแนะนำ ประเภทสารคดีทั่วไป · รางวัลเซเว่นบุ๊คอะวอร์ด',
    },
    startYear: 2020,
  },
  {
    section: sectionKey('awards', 'Awarded Literature'),
    title: { th: 'กระต่ายในพระจันทร์' },
    details: {
      en: 'First runner-up, Seven Book Award; Commendation Award (teen category), National Outstanding Book Awards',
      th: 'รองชนะเลิศอันดับหนึ่ง รางวัลเซเว่นบุ๊คอะวอร์ด และรางวัลชมเชย งานประกวดหนังสือดีเด่นแห่งชาติ',
    },
    startYear: 2019,
    dateText: { en: '2019 and 2017', th: '2019 และ 2017' },
  },
]

/* ------------------------------------------------------------ publications */

export type PublicationSeed = {
  section: 'Journal Articles' | 'Books & Chapters'
  title: Bi
  authors: Bi
  citation?: Bi
  year: number
  language: 'th' | 'en'
  indexing?: 'q1' | 'q2' | 'q3' | 'q4' | 'tci1' | 'tci2'
  sortOrder?: number
}

const THA = 'กาญจน์นภา พงศ์พนรัตน์'
const PHUM = 'ภูมิฐวัศ สัมพันธ์พานิช'

export const publications: PublicationSeed[] = [
  {
    section: 'Journal Articles',
    title: { en: 'Rural community revitalization through disaster tourism in Japan' },
    authors: { en: 'Chieochan, P. Kannapa, Ishii, K., & Suppasri, A.' },
    citation: { en: 'Discover Sustainability, 7, 1421' },
    year: 2026,
    language: 'en',
    indexing: 'q1',
  },
  {
    section: 'Journal Articles',
    title: {
      en: 'Stakeholder Engagement Process in Water Saving Initiatives for Sustainable Tourist Destination in Samui Island, Thailand',
    },
    authors: { en: 'Pongponrat, K.' },
    citation: { en: 'Pertanika Journal of Social Sciences and Humanities, 30(3)' },
    year: 2022,
    language: 'en',
    indexing: 'q3',
    sortOrder: 10,
  },
  {
    section: 'Journal Articles',
    title: {
      en: 'The Intangible Impacts of Mass Running Events on Communities–Evidence from Thailand',
    },
    authors: { en: 'Jantori, P., & Pongponrat, K.' },
    citation: { en: 'Human Behavior, Development and Society, 23(1)' },
    year: 2022,
    language: 'en',
    indexing: 'tci2',
    sortOrder: 20,
  },
  {
    section: 'Journal Articles',
    title: {
      en: 'Critical Success Factors in Marathon Running Event Management in Thailand–A Resource-based Perspective',
    },
    authors: { en: 'Jantori, P., & Pongponrat, K.' },
    citation: { en: 'NIDA Business Journal, 30' },
    year: 2022,
    language: 'en',
    indexing: 'tci2',
    sortOrder: 30,
  },
  {
    section: 'Journal Articles',
    title: {
      en: 'University Volunteer Programs for Post-Disaster Recovery: The Case of Post-Tsunami Japan',
    },
    authors: { en: 'Pongponrat, K.' },
    citation: { en: 'Kasetsart Journal of Social Sciences, 21(1), 31–36' },
    year: 2021,
    language: 'en',
    indexing: 'q2',
  },
  {
    section: 'Journal Articles',
    title: {
      th: 'การส่งเสริมการปลูกเฮมพ์ในพื้นที่ปนเปื้อนแคดเมียม เพื่อพัฒนาเป็นผลิตภัณฑ์ชุมชน: กรณีศึกษาตำบลแม่ตาว อำเภอแม่สอด จังหวัดตาก',
    },
    authors: { th: `${PHUM} และ ${THA}` },
    citation: { th: 'วารสารสังคมศาสตร์ มหาวิทยาลัยศรีนครินทรวิโรฒ ปีที่ 23 ฉบับที่ 1 (มกราคม–มิถุนายน)' },
    year: 2020,
    language: 'th',
    indexing: 'tci1',
  },
  {
    section: 'Journal Articles',
    title: { th: 'ปัจจัยเสี่ยงและความเปราะบางทางสังคมของเยาวชนต่อการติดการพนัน' },
    authors: { th: THA },
    citation: {
      th: 'Veridian E-Journal, Silpakorn University (สาขามนุษยศาสตร์) 12(1), มกราคม–กุมภาพันธ์ 2019',
    },
    year: 2019,
    language: 'th',
    indexing: 'tci1',
    sortOrder: 10,
  },
  {
    section: 'Journal Articles',
    title: {
      th: 'การมีส่วนร่วมของชุมชนกับการพัฒนา: กรณีศึกษาองค์กรสอนดนตรีในชุมชนแออัด เขตคลองเตย จังหวัดกรุงเทพมหานคร',
    },
    authors: { th: `พงษ์เทพ จิตดวงเปรม และ ${THA}` },
    citation: {
      th: 'Humanities, Social Sciences and Arts, 12(1), มกราคม–กุมภาพันธ์ 2019, 866–887',
    },
    year: 2019,
    language: 'th',
    indexing: 'tci1',
    sortOrder: 20,
  },
  {
    section: 'Journal Articles',
    title: { th: '“เฮมพ์” กับการพัฒนาผลิตภัณฑ์ชุมชนอย่างสร้างสรรค์และยั่งยืน' },
    authors: { th: THA },
    citation: { th: 'วารสารสิ่งแวดล้อม ปีที่ 23 ฉบับที่ 3' },
    year: 2019,
    language: 'th',
    sortOrder: 30,
  },
  {
    section: 'Journal Articles',
    title: { th: 'เฮมพ์…รากเหง้าแห่งวิถีชีวิตวัฒนธรรมชาวม้ง' },
    authors: { th: `${PHUM} และ ${THA}` },
    citation: { th: 'วารสารสิ่งแวดล้อม ปีที่ 23 ฉบับที่ 3' },
    year: 2019,
    language: 'th',
    sortOrder: 40,
  },
  {
    section: 'Journal Articles',
    title: {
      en: 'Social Vulnerability of Marginalized People in Times of Disaster: Case of Thai Women in Japan Tsunami 2011',
    },
    authors: { en: 'Pongponrat, K., & Ishii, K.' },
    citation: { en: 'International Journal of Disaster Risk Reduction, 27, 133–141' },
    year: 2018,
    language: 'en',
    indexing: 'q1',
  },
  {
    section: 'Journal Articles',
    title: {
      en: 'Volunteer Tourism Development: Perceptions from University Students in Thailand',
    },
    authors: { en: 'Pongponrat, K.' },
    citation: {
      en: 'Journal of Social Science, Humanities, and Arts, 17(1), January–April, 115–148',
    },
    year: 2017,
    language: 'en',
    indexing: 'tci1',
    sortOrder: 10,
  },
  {
    section: 'Journal Articles',
    title: {
      en: 'Co-Management of Revitalization after Tsunami Disaster: A Case of Local Tourism in Ishinomaki City, Japan',
    },
    authors: { en: 'Pongponrat, K.' },
    citation: { en: 'International Journal of Social Science and Humanity, 7(6), June, 393–396' },
    year: 2017,
    language: 'en',
    indexing: 'tci1',
    sortOrder: 20,
  },
  {
    section: 'Journal Articles',
    title: {
      en: 'Domestic Labor Migration for Local Tourism Development: From ISAN to Samui, Southern of Thailand',
    },
    authors: { en: 'Pongponrat, K.' },
    citation: {
      en: 'International Journal of Social Science and Humanity, 5(9), September, 773–777',
    },
    year: 2015,
    language: 'en',
    indexing: 'tci1',
    sortOrder: 10,
  },
  {
    section: 'Journal Articles',
    title: {
      en: 'Thai Women as Marginalized Population in Disaster Affected Areas: The Case of the Great East Japan Earthquake and Tsunami 2011',
    },
    authors: { en: 'Pongponrat, K., & Ishii, K.' },
    citation: { en: 'Contemporary History Research, March, 1–21' },
    year: 2015,
    language: 'en',
    sortOrder: 20,
  },
  {
    section: 'Journal Articles',
    title: {
      en: 'Sources of Organizational resiliency during the Thailand Floods of 2011: A Test of the Bonding and Bridging Hypotheses',
    },
    authors: { en: 'Andrew, S., Arlikatti, S., Siebeneck, L., Pongponrat, K., & Jaikampan, K.' },
    citation: { en: 'Disasters, August' },
    year: 2015,
    language: 'en',
    indexing: 'q1',
    sortOrder: 30,
  },
  {
    section: 'Books & Chapters',
    title: {
      en: 'Sustainability in Tourism: Understanding Sustainable Solutions for Tourism Industry',
    },
    authors: { en: 'Kannapa Pongponrat' },
    citation: { en: 'Nova Science Publishers, New York, USA' },
    year: 2022,
    language: 'en',
  },
  {
    section: 'Books & Chapters',
    title: { en: 'Social Media: A Proxy Voice of Elephants' },
    authors: { en: 'Pongponrat, K., & Chantradon, N.' },
    citation: {
      en: 'The Elephant Tourism Business, edited by E. Laws, N. Scott, X. Font and J. Koldowski, CABI',
    },
    year: 2020,
    language: 'en',
  },
]

/* -------------------------------------------------------------- activities */

export type ActivitySeed = {
  /** Explicit slug (required for Thai-only titles; English titles produce the same slug). */
  slug: string
  /** YYYY-MM-DD */
  date: string
  title: Bi
  summary: Bi
  subtitle: Bi
  body: { en: string[]; th: string[] }
}

export const activities: ActivitySeed[] = [
  // The three in Figma (newest first on Home).
  {
    slug: 'safe-city-innovator',
    date: '2026-08-04',
    title: { en: 'Safe City Innovator' },
    summary: { en: 'LEGO® SERIOUS PLAY® workshop', th: 'เวิร์กช็อป LEGO® SERIOUS PLAY®' },
    subtitle: {
      en: 'Workshop at The 1st Symposium on Crime Science',
      th: 'เวิร์กช็อปในงาน The 1st Symposium on Crime Science',
    },
    body: {
      en: [
        'Facilitated the LEGO® SERIOUS PLAY® workshop “Safe City Innovator” at The 1st Symposium on Crime Science, under the theme Building Thailand’s Crime Science and Justice Innovation Ecosystem. The workshop was organised by the Center for Crime Science.',
      ],
      th: [
        'ร่วมเป็นวิทยากรกระบวนการในเวิร์กช็อป LEGO® SERIOUS PLAY® หัวข้อ Safe City Innovator ในงาน The 1st Symposium on Crime Science ภายใต้หัวข้อ Building Thailand’s Crime Science and Justice Innovation Ecosystem',
      ],
    },
  },
  {
    slug: 'safe-city-innovators-workshop',
    date: '2026-06-22',
    title: { en: 'Safe City Innovators Workshop' },
    summary: { en: 'Thailand Research Expo 2026', th: 'Thailand Research Expo 2026' },
    subtitle: {
      en: 'Workshop at Thailand Research Expo 2026',
      th: 'เวิร์กช็อปในงาน Thailand Research Expo 2026',
    },
    body: {
      en: [
        'Facilitated the Safe City Innovators Workshop, organised by the Center for Crime Science, at Thailand Research Expo 2026.',
      ],
      th: [
        'ร่วมเป็นวิทยากรกระบวนการในเวิร์กช็อป Safe City Innovators Workshop โดย Center for Crime Science ในงาน Thailand Research Expo 2026',
      ],
    },
  },
  {
    slug: 'tohoku-beyond-the-screen',
    date: '2026-02-15',
    title: { en: 'Tohoku beyond the Screen' },
    summary: { en: 'Japanese Film Festival 2026', th: 'Japanese Film Festival 2026' },
    subtitle: {
      en: 'Panel at the Japanese Film Festival 2026',
      th: 'วงเสวนาในงาน Japanese Film Festival 2026',
    },
    body: {
      en: [
        'Took part in a panel discussion on “Tohoku beyond the Screen – A Journal of Resilience, Regeneration, and Daily Life” at the Japanese Film Festival 2026 (JFF2026), organised by The Japan Foundation at House Samyan.',
      ],
      th: [
        'ร่วมเสวนาในหัวข้อ “Tohoku beyond the Screen – A Journal of Resilience, Regeneration, and Daily Life” ในงาน Japanese Film Festival 2026 จัดโดย The Japan Foundation ณ House Samyan',
      ],
    },
  },
  // Recent talks from "Consultancy Works and Public Lectures" (2024–2025).
  {
    slug: 'joint-taskforce-human-trafficking-2025',
    date: '2025-12-04',
    title: {
      th: 'การวิเคราะห์และประเมินสถานการณ์ผู้มีส่วนได้ส่วนเสีย และความท้าทายต่อการดำเนินการต่อไปข้างหน้า',
    },
    summary: {
      en: 'Special lecture at The 2025 Joint Taskforce on Human Trafficking, Forced Labour, and Forced Criminality',
      th: 'บรรยายพิเศษในงาน The 2025 Joint Taskforce on Human Trafficking, Forced Labour, and Forced Criminality',
    },
    subtitle: {
      en: 'Organised by the Department of Special Investigation (DSI) and International Justice Mission Foundation',
      th: 'จัดโดย กองคดีค้ามนุษย์ กรมสอบสวนคดีพิเศษ (DSI) และมูลนิธิ International Justice Mission',
    },
    body: {
      en: [
        'Gave a special lecture on stakeholder analysis and assessment, and the challenges of moving forward, at the conference “The 2025 Joint Taskforce on Human Trafficking, Forced Labour, and Forced Criminality: No One Left Behind”, held on 4 December 2025.',
        'The conference was organised by the Anti-Human Trafficking Division of the Department of Special Investigation (DSI) and International Justice Mission Foundation.',
      ],
      th: [
        'วิทยากรบรรยายพิเศษ หัวข้อ “การวิเคราะห์และประเมินสถานการณ์ผู้มีส่วนได้ส่วนเสีย และความท้าทายต่อการดำเนินการต่อไปข้างหน้า” ในงานประชุม The 2025 Joint Taskforce on Human Trafficking, Forced Labour, and Forced Criminality: No One Left Behind เมื่อวันที่ 4 ธันวาคม 2568',
        'จัดโดย กองคดีค้ามนุษย์ กรมสอบสวนคดีพิเศษ (DSI) และมูลนิธิโอเจเอ็ม หรือ International Justice Mission Foundation',
      ],
    },
  },
  {
    slug: 'bridging-disaster-knowledge-and-hope-tourism',
    date: '2025-09-11',
    title: { en: 'Bridging Disaster Knowledge and Hope Tourism' },
    summary: { en: 'Keynote at the Japan Studies Caravan', th: 'ปาฐกถาพิเศษ Japan Studies Caravan' },
    subtitle: {
      en: 'Organised by The Japan Foundation with the School of Social Innovation, Mae Fah Luang University',
      th: 'จัดโดย Japan Foundation ร่วมกับ School of Social Innovation มหาวิทยาลัยแม่ฟ้าหลวง',
    },
    body: {
      en: [
        'Keynote speaker at the Japan Studies Caravan in Chiang Rai, on 11–12 September 2025. The event was organised by The Japan Foundation together with the School of Social Innovation, Mae Fah Luang University.',
      ],
      th: [
        'Keynote Speaker หัวข้อ “Bridging Disaster Knowledge and Hope Tourism” ในงาน Japan Studies Caravan จัดโดย Japan Foundation ร่วมกับ School of Social Innovation มหาวิทยาลัยแม่ฟ้าหลวง จังหวัดเชียงราย เมื่อวันที่ 11–12 กันยายน 2568',
      ],
    },
  },
  {
    slug: 'thailand-green-city-network-2025',
    date: '2025-08-27',
    title: {
      th: 'การประชุมถอดบทเรียนเพิ่มขีดความสามารถเครือข่ายการส่งเสริมเมืองสิ่งแวดล้อมยั่งยืน (Thailand Green City Network)',
    },
    summary: {
      en: 'Facilitator · Department of Climate Change and Environment',
      th: 'วิทยากรกระบวนการ · กรมการเปลี่ยนแปลงสภาพภูมิอากาศและสิ่งแวดล้อม',
    },
    subtitle: {
      en: 'Thailand Green City Network, 27–28 August 2025',
      th: 'Thailand Green City Network 27–28 สิงหาคม 2568',
    },
    body: {
      en: [
        'Facilitated the lessons-learned meeting on strengthening the network that promotes sustainable green cities in eco-industrial areas (Thailand Green City Network), organised by the Department of Climate Change and Environment on 27–28 August 2025.',
      ],
      th: [
        'วิทยากรกระบวนการในการประชุมถอดบทเรียนเพิ่มขีดความสามารถเครือข่ายการส่งเสริมเมืองสิ่งแวดล้อมยั่งยืนในเขตพื้นที่เมืองอุตสาหกรรมเชิงนิเวศ (Thailand Green City Network) จัดโดย กรมการเปลี่ยนแปลงสภาพภูมิอากาศและสิ่งแวดล้อม เมื่อวันที่ 27–28 สิงหาคม 2568',
      ],
    },
  },
  {
    slug: 'intelligence-analyst-training-2025',
    date: '2025-08-25',
    title: {
      th: 'โครงการฝึกอบรมเจ้าหน้าที่วิเคราะห์ข่าว ศูนย์ปฏิบัติการ หน่วยบัญชาการสงครามพิเศษ',
    },
    summary: {
      en: 'Special lecture · Special Warfare Command training programme',
      th: 'วิทยากรบรรยายพิเศษ · หน่วยบัญชาการสงครามพิเศษ',
    },
    subtitle: {
      en: 'Camp Somdet Phra Narai Maharat, 25–26 August 2025',
      th: 'ค่ายสมเด็จพระนารายณ์มหาราช 25–26 สิงหาคม 2568',
    },
    body: {
      en: [
        'Gave a special lecture in the training programme for intelligence analysis officers of the Operations Centre, Special Warfare Command, at Camp Somdet Phra Narai Maharat, on 25–26 August 2025.',
      ],
      th: [
        'วิทยากรบรรยายพิเศษ โครงการฝึกอบรมเจ้าหน้าที่วิเคราะห์ข่าว ศูนย์ปฏิบัติการ หน่วยบัญชาการสงครามพิเศษ ค่ายสมเด็จพระนารายณ์มหาราช เมื่อวันที่ 25–26 สิงหาคม 2568',
      ],
    },
  },
  {
    slug: 'disaster-stories-along-the-3-11-densho-road',
    date: '2024-12-16',
    title: { en: 'Disaster Stories along the 3.11 Densho Road' },
    summary: {
      en: 'Keynote · International Seminar on 20 Years Aceh Tsunami Disaster',
      th: 'ปาฐกถาพิเศษ · International Seminar on 20 Years Aceh Tsunami Disaster',
    },
    subtitle: {
      en: 'Universitas Syiah Kuala, Banda Aceh, Indonesia',
      th: 'Universitas Syiah Kuala, Banda Aceh, อินโดนีเซีย',
    },
    body: {
      en: [
        'Keynote speaker at the International Seminar on 20 Years Aceh Tsunami Disaster, on 16 December 2024 in Banda Aceh, Indonesia. The seminar was organised by the Tsunami and Disaster Mitigation Research Center (TDMRC), Universitas Syiah Kuala, and BPBA.',
      ],
      th: [
        'Keynote Speaker หัวข้อ “Disaster Stories along the 3.11 Densho Road” ในงาน International Seminar on 20 Years Aceh Tsunami Disaster เมื่อวันที่ 16 ธันวาคม 2567 ณ เมืองบันดาอาเจะห์ ประเทศอินโดนีเซีย จัดโดย Tsunami and Disaster Mitigation Research Center (TDMRC), Universitas Syiah Kuala และ BPBA',
      ],
    },
  },
  {
    slug: 'bridging-research-and-practical-tsunami-disaster-mitigation',
    date: '2024-12-12',
    title: {
      en: 'Bridging Research and Practical through Collaboration between Thailand and Japan on Tsunami Disaster Mitigation',
    },
    summary: {
      en: 'Panel · 2nd Thailand Symposium on Earthquake Research',
      th: 'วิทยากรเสวนา · 2nd Thailand Symposium on Earthquake Research',
    },
    subtitle: {
      en: 'Special Chapter: 20 Years on – Remembering the 2004 Indian Ocean Tsunami, Phang Nga',
      th: 'Special Chapter: 20 Years on – Remembering the 2004 Indian Ocean Tsunami จังหวัดพังงา',
    },
    body: {
      en: [
        'Panel speaker at The 2nd Thailand Symposium on Earthquake Research, Special Chapter: 20 Years on – Remembering the 2004 Indian Ocean Tsunami, on 12–13 December 2024 in Phang Nga. The symposium was organised by the National Earthquake Research Center together with the National Research Council of Thailand.',
      ],
      th: [
        'Panel Speaker หัวข้อ “Bridging Research and Practical through Collaboration between Thailand and Japan on Tsunami Disaster Mitigation” ในงาน The 2nd Thailand Symposium on Earthquake Research Special Chapter: 20 Years on – Remembering the 2004 Indian Ocean Tsunami จัดโดย ศูนย์วิจัยแผ่นดินไหวแห่งชาติร่วมกับสำนักงานวิจัยแห่งชาติ เมื่อวันที่ 12–13 ธันวาคม 2567 จังหวัดพังงา',
      ],
    },
  },
]

/* ----------------------------------------------------------------- globals */

export const profile = {
  name: { th: 'กาญจน์นภา พงศ์พนรัตน์ เชี่ยวชาญ', en: 'Kannapa Pongponrat Chieochan' },
  honorific: { th: 'รองศาสตราจารย์ ดร.', en: 'Associate Professor, Ph.D.' },
  affiliation: {
    th: 'วิทยาลัยนวัตกรรม มหาวิทยาลัยธรรมศาสตร์',
    en: 'College of Innovation · Thammasat University',
  },
  tagline: {
    th: 'ศึกษาการพัฒนาสังคมและการมีส่วนร่วมของชุมชนผ่านงานวิจัยด้านการท่องเที่ยวอย่างยั่งยืน ความเปราะบางทางสังคม และการฟื้นตัวจากภัยพิบัติ',
    en: 'I study social development and community participation through research on sustainable tourism, social vulnerability, and disaster recovery.',
  },
  roleLine: {
    th: 'รองศาสตราจารย์ด้านสังคมวิทยา และอาจารย์ประจำวิทยาลัยนวัตกรรม มหาวิทยาลัยธรรมศาสตร์',
    en: 'Associate Professor in Sociology, College of Innovation, Thammasat University',
  },
  biography: [
    {
      heading: { th: 'การสอนและการวิจัย', en: 'Teaching and research' },
      text: {
        th: 'รศ. ดร.กาญจน์นภา พงศ์พนรัตน์ เชี่ยวชาญ สอนในหลักสูตรนวัตกรรมการบริการ และศึกษาการมีส่วนร่วมของชุมชนในการพัฒนาสังคม การท่องเที่ยวอย่างยั่งยืน และการฟื้นตัวจากภัยพิบัติ',
        en: 'Assoc. Prof. Dr. Kannapa Pongponrat Chieochan teaches in the Service Innovation Program and studies community participation in social development, sustainable tourism, and disaster recovery.',
      },
    },
    {
      heading: { th: 'การศึกษาระดับปริญญาเอก', en: 'Doctoral education' },
      text: {
        th: 'สำเร็จการศึกษาด้านการวางแผนเพื่อการพัฒนาภูมิภาคและชนบท จากสถาบันเทคโนโลยีแห่งเอเชีย',
        en: 'Completed a Ph.D. in Regional and Rural Development Planning at the Asian Institute of Technology.',
      },
    },
  ],
  portraitAlt: {
    th: 'ภาพถ่ายบุคคลของ รศ. ดร.กาญจน์นภา พงศ์พนรัตน์ เชี่ยวชาญ',
    en: 'Portrait of Assoc. Prof. Dr. Kannapa Pongponrat Chieochan',
  },
  /** Used only when `content-import/private.json` is missing (ADR-017). */
  placeholderContacts: [
    {
      label: { th: 'Email', en: 'Email' },
      value: 'professor@example.com',
      url: 'mailto:professor@example.com',
    },
  ],
  placeholderFooterEmail: 'professor@example.com',
}

/** Page title (English in both locales, ADR-016) and the line under it. */
export const pageTexts: Record<TextPageKey, { title: string; intro?: Bi }> = {
  about: { title: 'About Me' },
  education: {
    title: 'Education',
    intro: {
      th: 'รัฐศาสตร์ การบริหารเพื่อการพัฒนา และการวางแผนเพื่อการพัฒนาภูมิภาคและชนบท',
      en: 'Political science, development administration, and regional and rural development planning',
    },
  },
  experience: {
    title: 'Academic Experience',
    intro: {
      th: 'บทบาทด้านการสอน การวิจัย และการบริการวิชาการ',
      en: 'Roles in teaching, research, and academic service',
    },
  },
  research: {
    title: 'Research & Projects',
    intro: {
      th: 'การพัฒนาสังคมผ่านการมีส่วนร่วมของชุมชน การท่องเที่ยวอย่างยั่งยืน และการเรียนรู้จากภัยพิบัติ',
      en: 'Social development through community participation, sustainable tourism, and learning from disasters',
    },
  },
  consultancy: {
    title: 'Consultancy & Public Lectures',
    intro: {
      th: 'งานให้คำปรึกษา การบรรยาย และการจัดกระบวนการเรียนรู้ร่วมกับหน่วยงานต่าง ๆ',
      en: 'Consulting, lectures, and facilitated learning with a range of organisations',
    },
  },
  publications: {
    title: 'Academic Publications',
    intro: {
      th: 'บทความวารสาร หนังสือ และบทในหนังสือที่คัดจากประวัติวิชาการ',
      en: 'Journal articles, books, and chapters from the academic record',
    },
  },
  'creative-projects': {
    title: 'Creative Projects',
    intro: {
      th: 'งานสร้างสรรค์ด้านวรรณกรรมและงานภัณฑารักษ์',
      en: 'Creative work in literature and curating',
    },
  },
  literature: {
    title: 'Literature',
    intro: {
      th: 'งานเขียนและงานแปลว่าด้วยเรื่องเล่าท้องถิ่น ความหวัง และประสบการณ์ชีวิต',
      en: 'Writing and translation about local stories, hope, and lived experience',
    },
  },
  curating: {
    title: 'Curating',
    intro: {
      th: 'โครงการด้านงานภัณฑารักษ์และการจัดนิทรรศการ',
      en: 'Curatorial and exhibition projects',
    },
  },
  awards: {
    title: 'Awards & Honors',
    intro: { th: 'รางวัลในงานวิจัยและวรรณกรรม', en: 'Awards for research and literature' },
  },
  gallery: {
    title: 'Gallery',
    intro: {
      th: 'รวมภาพจากการสอน งานวิจัย และกิจกรรมวิชาการ',
      en: 'Photographs from teaching, research, and academic activities',
    },
  },
  hopefullyhope: { title: 'HopefullyHope Project' },
}

export const siteSettings = {
  siteTitle: { th: 'กาญจน์นภา พงศ์พนรัตน์ เชี่ยวชาญ', en: 'Kannapa Pongponrat Chieochan' },
  siteDescription: {
    th: 'เว็บไซต์ส่วนตัวด้านวิชาการของ รศ. ดร.กาญจน์นภา พงศ์พนรัตน์ เชี่ยวชาญ วิทยาลัยนวัตกรรม มหาวิทยาลัยธรรมศาสตร์ งานวิจัย ผลงานตีพิมพ์ งานที่ปรึกษา และงานสร้างสรรค์',
    en: 'Personal academic website of Assoc. Prof. Dr. Kannapa Pongponrat Chieochan, College of Innovation, Thammasat University: research, publications, consultancy, and creative work.',
  },
}

/** Home → Selected Work, in Figma order. Points at seed items by their English (or Thai) title. */
export const selectedWork: {
  kind: 'publication' | 'entry'
  /** English title (or Thai when the work has no English title). */
  title: string
  /** For entries: section key. */
  section?: string
  label: Required<Bi>
}[] = [
  {
    kind: 'publication',
    title: 'Rural community revitalization through disaster tourism in Japan',
    label: {
      th: 'ผลงานตีพิมพ์ · Discover Sustainability, 2026',
      en: 'Publication · Discover Sustainability, 2026',
    },
  },
  {
    kind: 'entry',
    title: 'Bridging Disaster Knowledge and Hope Tourism: Learning Experiences from Tohoku Region',
    section: sectionKey('research', 'Selected Projects'),
    label: { th: 'โครงการวิจัย · The Sumitomo Foundation', en: 'Research · The Sumitomo Foundation' },
  },
  {
    kind: 'entry',
    title: 'Let Hope Guide Us (ให้ความหวังนำทางเรา)',
    section: sectionKey('literature', 'Original Writing'),
    label: {
      th: 'วรรณกรรมกึ่งสารคดี · สำนักพิมพ์บ้านหนังสือ',
      en: 'Literature · Baan Nangsu Publishing',
    },
  },
]
