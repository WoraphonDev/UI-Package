/* Russian words for every piece in @gecko-ui-kit/overlays.
     setLocale('ru', ruOverlays)   // setLocale from @gecko-ui-kit/motion, ruOverlays = this file's default export;
                                   // with the components and shell ones: setLocale('ru', ru, ruOverlays, ruShell)
   Keys are the piece names; inside, the same keys as each piece's `words` option. */

/** Russian plural: pl(n, 'результат', 'результата', 'результатов') → the form for 1 / 2–4 / 5+ (11–14 take the last). */
const pl = (n, one, few, many) => {
  const a = Math.abs(Math.trunc(Number(String(n).replace(/[^\d.-]/g, '')) || 0)) % 100, b = a % 10;
  return a > 10 && a < 20 ? many : b === 1 ? one : b >= 2 && b <= 4 ? few : many;
};

export default {
  modal: { close: 'Закрыть' },
  drawer: { close: 'Закрыть' },
  confirm: { title: 'Вы уверены?', ok: 'Подтвердить', cancel: 'Отмена' },
  toast: { undo: 'Отменить', undone: 'Отменено' },
  palette: { placeholder: 'Поиск…', emptyTitle: 'Ничего не найдено', emptyBody: 'Попробуйте другое слово.' },

  bgTask: {
    region: 'Фоновые задачи',
    working: 'Выполняется…',
    cancel: 'Отмена',
    minimize: 'Свернуть',
    close: 'Закрыть',
    show: (title, state) => `${title}, ${state}. Показать подробности`,
    done: 'Готово',
    failed: 'Что-то пошло не так',
    failedShort: 'Ошибка',
    retry: 'Повторить',
    left: (t) => `Осталось около ${t}`,
    sec: (n) => `${n} с`,
    min: (n) => `${n} мин`,
    hour: (h, m) => `${h} ч ${m} мин`,
    sayStart: (title) => `${title}: начато`,
    sayAt: (title, pct) => `${title}: ${pct}%`,
    sayDone: (title) => `${title}: готово`,
    sayFailed: (title, why) => `${title}: ошибка${why ? ` — ${why}` : ''}`,
  },

  contextMenu: { label: 'Действия' },

  cookieBanner: {
    label: 'Настройки cookie',
    title: 'Мы используем cookie',
    text: 'Некоторые cookie нужны для работы сайта. С вашего согласия мы также используем cookie, чтобы понимать, как используется сайт, и показывать подходящие предложения.',
    accept: 'Принять все', reject: 'Отклонить все', settings: 'Настройки', save: 'Сохранить выбор',
    always: 'Всегда включены', policy: 'Политика конфиденциальности',
  },

  filterBar: {
    label: 'Фильтры', filters: 'Фильтры', more: 'Ещё', moreTitle: 'Другие фильтры',
    clear: 'Сбросить', clearAll: 'Сбросить все', apply: 'Показать результаты',
    show: (n, text) => `Показать ${text} ${pl(n, 'результат', 'результата', 'результатов')}`,
    results: (n, text) => `${text} ${pl(n, 'результат', 'результата', 'результатов')}`,
    remove: (text) => `Убрать ${text}`,
    search: 'Поиск', noMatch: 'Ничего не подходит',
    on: (n) => `Выбрано: ${n}`,
  },

  lightbox: {
    label: 'Просмотр изображений', close: 'Закрыть', prev: 'Предыдущее изображение', next: 'Следующее изображение', zoomIn: 'Увеличить', zoomOut: 'Уменьшить',
    count: (i, n) => `${i} / ${n}`, image: (i, n, cap) => `Изображение ${i} из ${n}${cap ? `: ${cap}` : ''}`,
  },

  loadingBar: { label: 'Загрузка страницы', loading: 'Загрузка…', done: '', failed: 'Ошибка загрузки' },

  reportDialog: {
    title: 'Пожаловаться на объявление',
    sub: 'Автор не узнает, кто отправил жалобу.',
    step: (i, n) => `Шаг ${i} из ${n}`,
    question: 'Что не так?',
    reasons: {
      scam: { label: 'Мошенничество', hint: 'Просят оплатить вне сайта или выглядит как подделка' },
      photos: { label: 'Фото не соответствуют', hint: 'В реальности выглядит иначе' },
      price: { label: 'Неверная цена', hint: 'Скрытые платежи или цена меняется при обращении' },
      prohibited: { label: 'Запрещённый товар', hint: 'То, что нельзя размещать' },
      spam: { label: 'Спам или дубликат', hint: 'Одно и то же объявление снова и снова' },
      other: { label: 'Другое', hint: 'Опишите своими словами' },
    },
    pickReason: 'Выберите причину, чтобы продолжить.',
    reasonIs: 'Причина',
    change: 'Изменить',
    details: 'Что произошло?',
    detailsOptional: 'Что-то ещё, что нам стоит знать? (необязательно)',
    placeholder: 'Пара подробностей поможет проверить быстрее.',
    minHint: (min) => `Не менее ${min} ${pl(min, 'символа', 'символов', 'символов')}`,
    required: 'Расскажите, что произошло.',
    tooShort: (min, n) => `Напишите чуть подробнее: не менее ${min} ${pl(min, 'символа', 'символов', 'символов')} (сейчас ${n}).`,
    counter: (n, max) => `${n} / ${max}`,
    files: 'Скриншоты (необязательно)',
    addFiles: 'Добавить скриншоты',
    removeFile: (name) => `Удалить ${name}`,
    tooMany: (max) => `Можно добавить не больше ${max} ${pl(max, 'скриншота', 'скриншотов', 'скриншотов')}.`,
    wrongType: (name) => `«${name}» — не изображение.`,
    tooBig: (name, mb) => `«${name}» больше ${mb} МБ.`,
    email: 'Ваша эл. почта (необязательно)',
    emailHint: 'Только если хотите получить ответ.',
    badEmail: 'Похоже, адрес указан неверно.',
    next: 'Далее',
    back: 'Назад',
    cancel: 'Отмена',
    send: 'Отправить жалобу',
    sending: 'Отправка…',
    close: 'Закрыть',
    failed: 'Не удалось отправить. Попробуйте ещё раз.',
    doneTitle: 'Спасибо, что сообщили',
    doneText: 'Мы рассмотрим жалобу в течение 24 часов.',
    button: 'Пожаловаться',
    reported: 'Жалоба отправлена',
  },

  shareButton: {
    share: 'Поделиться', title: 'Поделиться',
    line: 'LINE', facebook: 'Facebook', x: 'X', email: 'Эл. почта',
    copy: 'Копировать ссылку', copied: 'Скопировано', failed: 'Не удалось скопировать', announce: 'Ссылка скопирована',
  },

  splitButton: { more: 'Другие действия', group: '' },

  tour: { label: 'Обзор возможностей', next: 'Далее', back: 'Назад', skip: 'Пропустить', done: 'Готово', stepOf: 'Шаг {n} из {total}' },
};
