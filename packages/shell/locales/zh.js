/* Simplified Chinese (简体中文) words for the app shell (sidebar, topbar, tabbar, search).
     setLocale('zh', zhShell)   // setLocale from @gecko-ui-kit/motion, zhShell = this file's default export;
                                // call it before createShell(); with the others: setLocale('zh', zh, zhOverlays, zhShell)
   Same keys as createShell({ words }) — also read by the React and Vue <Shell>. */
export default {
  shell: {
    sidebar: '侧边栏', main: '主导航', collapse: '收起侧边栏', expand: '展开侧边栏', collapseTip: '收起  [', expandTip: '展开  [',
    account: '账号', open: '打开', menu: '打开菜单', breadcrumb: '面包屑导航', search: '搜索', searchPlaceholder: '搜索…', searchKey: '⌘K',
    theme: '切换主题', themeTip: '主题', bell: '通知', primary: '新建', tabs: '标签页', more: '更多', sections: '分区',
    shortcuts: '键盘快捷键', replay: '重新播放引导', searchPages: '搜索页面…', goTo: '前往', toggleRail: '收起 / 展开侧边栏',
    thisList: '当前列表', close: '关闭', empty: '暂无内容', emptyHint: '请为此路由添加页面。',
    loadFailed: '此页面无法加载', loadFailedHint: '请检查网络后重试。', retry: '重试', loading: '正在加载页面',
  },
};
