/* Thai words for every piece in @gecko-ui-kit/overlays.
     setLocale('th', thOverlays)   // setLocale from @gecko-ui-kit/motion, thOverlays = this file's default export;
                                   // with the components and shell ones: setLocale('th', th, thOverlays, thShell)
   Keys are the piece names; inside, the same keys as each piece's `words` option. */
export default {
  modal: { close: 'ปิด' },
  drawer: { close: 'ปิด' },
  confirm: { title: 'แน่ใจหรือไม่?', ok: 'ยืนยัน', cancel: 'ยกเลิก' },
  toast: { undo: 'เลิกทำ', undone: 'เลิกทำแล้ว' },
  palette: { placeholder: 'ค้นหา…', emptyTitle: 'ไม่พบรายการ', emptyBody: 'ลองใช้คำอื่น' },

  bgTask: {
    region: 'งานเบื้องหลัง',
    working: 'กำลังทำงาน…',
    cancel: 'ยกเลิก',
    minimize: 'ย่อ',
    close: 'ปิด',
    show: (title, state) => `${title}, ${state} ดูรายละเอียด`,
    done: 'เสร็จแล้ว',
    failed: 'เกิดข้อผิดพลาด',
    failedShort: 'ไม่สำเร็จ',
    retry: 'ลองอีกครั้ง',
    left: (t) => `เหลืออีกประมาณ ${t}`,
    sec: (n) => `${n} วิ`,
    min: (n) => `${n} นาที`,
    hour: (h, m) => `${h} ชม. ${m} นาที`,
    sayStart: (title) => `เริ่ม ${title} แล้ว`,
    sayAt: (title, pct) => `${title}: ${pct}%`,
    sayDone: (title) => `${title}: เสร็จแล้ว`,
    sayFailed: (title, why) => `${title} ไม่สำเร็จ${why ? `: ${why}` : ''}`,
  },

  contextMenu: { label: 'คำสั่ง' },

  cookieBanner: {
    label: 'ตัวเลือกคุกกี้',
    title: 'เราใช้คุกกี้',
    text: 'คุกกี้บางส่วนจำเป็นต่อการทำงานของเว็บไซต์ หากคุณอนุญาต เราจะใช้คุกกี้เพิ่มเติมเพื่อเข้าใจการใช้งานเว็บไซต์และแสดงข้อเสนอที่ตรงกับคุณ',
    accept: 'ยอมรับทั้งหมด', reject: 'ปฏิเสธทั้งหมด', settings: 'ตั้งค่า', save: 'บันทึกตัวเลือก',
    always: 'เปิดตลอด', policy: 'นโยบายความเป็นส่วนตัว',
  },

  filterBar: {
    label: 'ตัวกรอง', filters: 'ตัวกรอง', more: 'เพิ่มเติม', moreTitle: 'ตัวกรองเพิ่มเติม',
    clear: 'ล้าง', clearAll: 'ล้างทั้งหมด', apply: 'แสดงผลลัพธ์',
    show: (n, text) => `แสดง ${text} รายการ`,
    results: (n, text) => `${text} รายการ`,
    remove: (text) => `นำ ${text} ออก`,
    search: 'ค้นหา', noMatch: 'ไม่พบรายการที่ตรงกัน',
    on: (n) => `เปิดอยู่ ${n}`,
  },

  lightbox: {
    label: 'ดูรูปภาพ', close: 'ปิด', prev: 'รูปก่อนหน้า', next: 'รูปถัดไป', zoomIn: 'ซูมเข้า', zoomOut: 'ซูมออก',
    count: (i, n) => `${i} / ${n}`, image: (i, n, cap) => `รูปที่ ${i} จาก ${n}${cap ? `: ${cap}` : ''}`,
  },

  loadingBar: { label: 'กำลังโหลดหน้า', loading: 'กำลังโหลด…', done: '', failed: 'โหลดไม่สำเร็จ' },

  reportDialog: {
    title: 'รายงานรายการนี้',
    sub: 'เจ้าของรายการจะไม่เห็นว่าใครเป็นผู้รายงาน',
    step: (i, n) => `ขั้นที่ ${i} จาก ${n}`,
    question: 'รายการนี้มีปัญหาอะไร?',
    reasons: {
      scam: { label: 'หลอกลวงหรือฉ้อโกง', hint: 'ขอให้ชำระเงินนอกเว็บไซต์ หรือดูเหมือนของปลอม' },
      photos: { label: 'รูปไม่ตรงกับของจริง', hint: 'ของจริงดูแตกต่างจากในรูป' },
      price: { label: 'ราคาไม่ถูกต้อง', hint: 'มีค่าใช้จ่ายแอบแฝง หรือราคาเปลี่ยนเมื่อสอบถาม' },
      prohibited: { label: 'สินค้าต้องห้าม', hint: 'สิ่งที่ไม่อนุญาตให้ลงประกาศ' },
      spam: { label: 'สแปมหรือซ้ำ', hint: 'ลงประกาศเดิมซ้ำหลายครั้ง' },
      other: { label: 'เรื่องอื่น', hint: 'เล่าให้เราฟังด้วยคำของคุณเอง' },
    },
    pickReason: 'เลือกเหตุผลเพื่อไปต่อ',
    reasonIs: 'เหตุผล',
    change: 'เปลี่ยน',
    details: 'เกิดอะไรขึ้น?',
    detailsOptional: 'มีอะไรที่เราควรรู้เพิ่มอีกไหม? (ไม่บังคับ)',
    placeholder: 'รายละเอียดเล็กน้อยช่วยให้เราตรวจสอบได้เร็วขึ้น',
    minHint: (min) => `อย่างน้อย ${min} ตัวอักษร`,
    required: 'กรุณาเล่าว่าเกิดอะไรขึ้น',
    tooShort: (min, n) => `ขอเพิ่มอีกนิด: อย่างน้อย ${min} ตัวอักษร (ตอนนี้ ${n})`,
    counter: (n, max) => `${n} / ${max}`,
    files: 'ภาพหน้าจอ (ไม่บังคับ)',
    addFiles: 'เพิ่มภาพหน้าจอ',
    removeFile: (name) => `นำ ${name} ออก`,
    tooMany: (max) => `เพิ่มภาพหน้าจอได้สูงสุด ${max} ภาพ`,
    wrongType: (name) => `“${name}” ไม่ใช่ไฟล์รูปภาพ`,
    tooBig: (name, mb) => `“${name}” ใหญ่เกิน ${mb} MB`,
    email: 'อีเมลของคุณ (ไม่บังคับ)',
    emailHint: 'กรอกเฉพาะเมื่ออยากให้เราติดต่อกลับ',
    badEmail: 'อีเมลนี้ดูไม่ถูกต้อง',
    next: 'ถัดไป',
    back: 'ย้อนกลับ',
    cancel: 'ยกเลิก',
    send: 'ส่งรายงาน',
    sending: 'กำลังส่ง…',
    close: 'ปิด',
    failed: 'ส่งไม่สำเร็จ กรุณาลองอีกครั้ง',
    doneTitle: 'ขอบคุณที่แจ้งให้เราทราบ',
    doneText: 'เราจะตรวจสอบภายใน 24 ชั่วโมง',
    button: 'รายงานรายการ',
    reported: 'รายงานแล้ว',
  },

  shareButton: {
    share: 'แชร์', title: 'แชร์',
    line: 'LINE', facebook: 'Facebook', x: 'X', email: 'อีเมล',
    copy: 'คัดลอกลิงก์', copied: 'คัดลอกแล้ว', failed: 'คัดลอกไม่สำเร็จ', announce: 'คัดลอกลิงก์แล้ว',
  },

  splitButton: { more: 'คำสั่งเพิ่มเติม', group: '' },

  tour: { label: 'แนะนำการใช้งาน', next: 'ถัดไป', back: 'ย้อนกลับ', skip: 'ข้าม', done: 'เสร็จสิ้น', stepOf: 'ขั้นที่ {n} จาก {total}' },
};
