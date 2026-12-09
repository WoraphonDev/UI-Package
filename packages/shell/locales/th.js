/* Thai words for the app shell (sidebar, topbar, tabbar, search).
     setLocale('th', thShell)   // setLocale from @gecko-ui-kit/motion, thShell = this file's default export;
                                // call it before createShell(); with the others: setLocale('th', th, thOverlays, thShell)
   Same keys as createShell({ words }) — also read by the React and Vue <Shell>. */
export default {
  shell: {
    sidebar: 'แถบข้าง', main: 'เมนูหลัก', collapse: 'ย่อแถบข้าง', expand: 'ขยายแถบข้าง', collapseTip: 'ย่อ  [', expandTip: 'ขยาย  [',
    account: 'บัญชี', open: 'เปิด', menu: 'เปิดเมนู', breadcrumb: 'เส้นทางนำทาง', search: 'ค้นหา', searchPlaceholder: 'ค้นหา…', searchKey: '⌘K',
    theme: 'สลับธีม', themeTip: 'ธีม', bell: 'การแจ้งเตือน', primary: 'สร้างใหม่', tabs: 'แท็บ', more: 'เพิ่มเติม', sections: 'หมวด',
    shortcuts: 'แป้นลัด', replay: 'ดูแนะนำอีกครั้ง', searchPages: 'ค้นหาหน้า…', goTo: 'ไปที่', toggleRail: 'ย่อ / ขยายแถบข้าง',
    thisList: 'รายการนี้', close: 'ปิด', empty: 'ยังไม่มีอะไรที่นี่', emptyHint: 'เพิ่มหน้าสำหรับเส้นทางนี้',
    loadFailed: 'เปิดหน้านี้ไม่ได้', loadFailedHint: 'ตรวจการเชื่อมต่อแล้วลองใหม่', retry: 'ลองใหม่', loading: 'กำลังโหลดหน้า',
  },
};
