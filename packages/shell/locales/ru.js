/* Russian words for the app shell (sidebar, topbar, tabbar, search).
     setLocale('ru', ruShell)   // setLocale from @gecko-ui-kit/motion, ruShell = this file's default export;
                                // call it before createShell(); with the others: setLocale('ru', ru, ruOverlays, ruShell)
   Same keys as createShell({ words }) — also read by the React and Vue <Shell>. */
export default {
  shell: {
    sidebar: 'Боковая панель', main: 'Основное меню', collapse: 'Свернуть панель', expand: 'Развернуть панель', collapseTip: 'Свернуть  [', expandTip: 'Развернуть  [',
    account: 'аккаунт', open: 'Открыть', menu: 'Открыть меню', breadcrumb: 'Навигационная цепочка', search: 'Поиск', searchPlaceholder: 'Поиск…', searchKey: '⌘K',
    theme: 'Сменить тему', themeTip: 'Тема', bell: 'Уведомления', primary: 'Создать', tabs: 'Вкладки', more: 'Ещё', sections: 'Разделы',
    shortcuts: 'Сочетания клавиш', replay: 'Показать вступление снова', searchPages: 'Поиск страниц…', goTo: 'Перейти', toggleRail: 'Свернуть / развернуть панель',
    thisList: 'Этот список', close: 'Закрыть', empty: 'Пока пусто', emptyHint: 'Добавьте страницу для этого адреса.',
    loadFailed: 'Не удалось открыть страницу', loadFailedHint: 'Проверьте подключение и попробуйте снова.', retry: 'Повторить', loading: 'Загрузка страницы',
  },
};
