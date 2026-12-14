/**
 * Crop the full-page Figma export (figmadesign/Page-1.png, 3028×4096) into one PNG per frame
 * in design/frames/. Coordinates were measured on the 1479-px-wide preview (scale 2.0473).
 * Usage: node scripts/figma/crop-export.cjs
 */
const sharp = require('sharp')
const S = 3028 / 1479
const F = (name, x0, y0, x1, y1) => ({ name, x0, y0, x1, y1 })
const frames = [
  F('desktop-th-home', 0, 0, 347, 262), F('desktop-en-home', 370, 0, 717, 262),
  F('mobile-th-home', 743, 0, 842, 318), F('mobile-en-home', 868, 0, 967, 330),
  F('mobile-th-menu-open', 993, 0, 1090, 182), F('mobile-en-menu-open', 993, 190, 1090, 365),
  F('note-payload-cms-handoff', 1130, 0, 1305, 200),
  F('desktop-th-about', 0, 385, 347, 630), F('desktop-th-education', 370, 385, 717, 630),
  F('desktop-th-experience', 743, 385, 1090, 657),
  F('mobile-th-about', 1130, 385, 1231, 660), F('mobile-th-education', 1255, 385, 1356, 632),
  F('mobile-th-experience', 1379, 385, 1479, 632),
  F('desktop-th-research', 0, 735, 347, 1007), F('desktop-th-consultancy', 370, 735, 717, 1007),
  F('desktop-th-publications', 743, 735, 1090, 1062),
  F('mobile-th-research', 1130, 735, 1231, 1012), F('mobile-th-consultancy', 1255, 735, 1356, 1012),
  F('mobile-th-publications', 1379, 735, 1479, 1062),
  F('desktop-th-literature', 0, 1088, 347, 1306), F('desktop-th-awards', 370, 1088, 717, 1366),
  F('desktop-th-gallery', 743, 1088, 1090, 1292),
  F('mobile-th-literature', 1130, 1088, 1231, 1282), F('mobile-th-awards', 1255, 1088, 1356, 1345),
  F('mobile-th-gallery', 1379, 1088, 1479, 1255),
  F('desktop-th-hopefullyhope', 0, 1440, 347, 1632), F('desktop-th-activity-safe-city-innovator', 370, 1440, 717, 1652),
  F('desktop-th-activity-safe-city-workshop', 743, 1440, 1090, 1652),
  F('mobile-th-hopefullyhope', 1130, 1440, 1231, 1590), F('mobile-th-activity-safe-city-innovator', 1255, 1440, 1356, 1590),
  F('mobile-th-activity-safe-city-workshop', 1379, 1440, 1479, 1590),
  F('desktop-th-activity-tohoku', 0, 1790, 347, 2000), F('mobile-th-activity-tohoku', 1130, 1790, 1231, 1952),
]
;(async () => {
  for (const f of frames) {
    const left = Math.round(f.x0 * S)
    const top = Math.round(f.y0 * S)
    const width = Math.min(3028 - left, Math.round((f.x1 - f.x0) * S))
    const height = Math.min(4096 - top, Math.round((f.y1 - f.y0) * S))
    const upscale = f.name.startsWith('mobile') || f.name.startsWith('note') ? 3 : 2
    await sharp('figmadesign/Page-1.png')
      .extract({ left, top, width, height })
      .resize({ width: width * upscale })
      .png({ compressionLevel: 9, palette: true })
      .toFile(`design/frames/${f.name}.png`)
  }
  console.log(`${frames.length} frames → design/frames/`)
})()
