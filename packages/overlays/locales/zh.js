/* Simplified Chinese (简体中文) words for every piece in @gecko-ui-kit/overlays.
     setLocale('zh', zhOverlays)   // setLocale from @gecko-ui-kit/motion, zhOverlays = this file's default export;
                                   // with the components and shell ones: setLocale('zh', zh, zhOverlays, zhShell)
   Keys are the piece names; inside, the same keys as each piece's `words` option. */
export default {
  modal: { close: '关闭' },
  drawer: { close: '关闭' },
  confirm: { title: '确定吗？', ok: '确定', cancel: '取消' },
  toast: { undo: '撤销', undone: '已撤销' },
  palette: { placeholder: '搜索…', emptyTitle: '未找到结果', emptyBody: '换个关键词试试。' },

  bgTask: {
    region: '后台任务',
    working: '处理中…',
    cancel: '取消',
    minimize: '最小化',
    close: '关闭',
    show: (title, state) => `${title}，${state}。查看详情`,
    done: '已完成',
    failed: '出错了',
    failedShort: '失败',
    retry: '重试',
    left: (t) => `约剩${t}`,
    sec: (n) => `${n}秒`,
    min: (n) => `${n}分钟`,
    hour: (h, m) => `${h}小时${m}分钟`,
    sayStart: (title) => `${title}已开始`,
    sayAt: (title, pct) => `${title}：${pct}%`,
    sayDone: (title) => `${title}：已完成`,
    sayFailed: (title, why) => `${title}失败${why ? `：${why}` : ''}`,
  },

  contextMenu: { label: '操作' },

  cookieBanner: {
    label: 'Cookie 设置',
    title: '我们使用 Cookie',
    text: '部分 Cookie 用于保证网站正常运行。经您同意后，我们还会使用 Cookie 了解网站的使用情况，并为您展示相关优惠。',
    accept: '全部接受', reject: '全部拒绝', settings: '设置', save: '保存我的选择',
    always: '始终开启', policy: '隐私政策',
  },

  filterBar: {
    label: '筛选', filters: '筛选', more: '更多', moreTitle: '更多筛选',
    clear: '清除', clearAll: '全部清除', apply: '查看结果',
    show: (n, text) => `查看${text}个结果`,
    results: (n, text) => `${text}个结果`,
    remove: (text) => `移除${text}`,
    search: '搜索', noMatch: '无匹配项',
    on: (n) => `已选${n}项`,
  },

  lightbox: {
    label: '图片查看器', close: '关闭', prev: '上一张', next: '下一张', zoomIn: '放大', zoomOut: '缩小',
    count: (i, n) => `${i} / ${n}`, image: (i, n, cap) => `第${i}张，共${n}张${cap ? `：${cap}` : ''}`,
  },

  loadingBar: { label: '页面加载', loading: '加载中…', done: '', failed: '加载失败' },

  reportDialog: {
    title: '举报此信息',
    sub: '对方不会知道是谁举报的。',
    step: (i, n) => `第${i}步，共${n}步`,
    question: '有什么问题？',
    reasons: {
      scam: { label: '诈骗或欺诈', hint: '要求在站外付款，或看起来是假的' },
      photos: { label: '图片与实物不符', hint: '实物与图片不一样' },
      price: { label: '价格不实', hint: '有隐藏费用，或询问时改价' },
      prohibited: { label: '违禁物品', hint: '不允许发布的物品' },
      spam: { label: '垃圾信息或重复发布', hint: '同一内容反复发布' },
      other: { label: '其他问题', hint: '用您自己的话告诉我们' },
    },
    pickReason: '请选择一个原因以继续。',
    reasonIs: '原因',
    change: '更改',
    details: '发生了什么？',
    detailsOptional: '还有什么需要我们了解的吗？（选填）',
    placeholder: '提供一些细节，便于我们更快核实。',
    minHint: (min) => `至少${min}个字`,
    required: '请告诉我们发生了什么。',
    tooShort: (min, n) => `请再多写一点：至少${min}个字（当前${n}个）。`,
    counter: (n, max) => `${n} / ${max}`,
    files: '截图（选填）',
    addFiles: '添加截图',
    removeFile: (name) => `移除${name}`,
    tooMany: (max) => `最多可添加${max}张截图。`,
    wrongType: (name) => `“${name}”不是图片。`,
    tooBig: (name, mb) => `“${name}”超过${mb} MB。`,
    email: '您的邮箱（选填）',
    emailHint: '如需我们回复，请填写。',
    badEmail: '邮箱地址格式不正确。',
    next: '下一步',
    back: '上一步',
    cancel: '取消',
    send: '提交举报',
    sending: '正在提交…',
    close: '关闭',
    failed: '提交失败，请重试。',
    doneTitle: '感谢您的反馈',
    doneText: '我们会在24小时内处理。',
    button: '举报',
    reported: '已举报',
  },

  shareButton: {
    share: '分享', title: '分享',
    line: 'LINE', facebook: 'Facebook', x: 'X', email: '邮件',
    copy: '复制链接', copied: '已复制', failed: '复制失败', announce: '链接已复制',
  },

  splitButton: { more: '更多操作', group: '' },

  tour: { label: '功能导览', next: '下一步', back: '上一步', skip: '跳过', done: '完成', stepOf: '第{n}步，共{total}步' },
};
