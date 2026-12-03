// Разделы админки (как в v2/admin.html) и кому они доступны. Владелец видит всё.
export const ROLE_SECTIONS: Record<string, string[]> = {
  MANAGER: ['dash', 'leads', 'orders', 'customers', 'goods', 'acc', 'used', 'trade', 'repair', 'watch', 'reviews', 'promos'],
  CONTENT: ['dash', 'goods', 'show', 'sections', 'acc', 'banners', 'content', 'faq', 'reviews', 'seo', 'docs', 'used'],
};

export const canAccess = (role: string, section?: string) => {
  if (role === 'OWNER') return true;
  if (!section) return true; // без указания раздела — достаточно быть сотрудником
  return (ROLE_SECTIONS[role] || []).includes(section);
};

// Названия разделов (для журнала изменений)
export const SECTION_TITLES: Record<string, string> = {
  dash: 'Обзор', leads: 'Заявки', orders: 'Заказы', customers: 'Клиенты', reports: 'Отчёты', goods: 'Товары', acc: 'Аксессуары', show: 'Витрина и порядок',
  tg: 'Прайсы из Telegram', price: 'Цены и оплата', used: 'Б/У техника', banners: 'Акции и баннеры', promos: 'Промокоды',
  trade: 'Трейд-ин', repair: 'Ремонт', svc: 'Услуги и гарантия', delivery: 'Доставка', content: 'Тексты и контакты',
  faq: 'FAQ и консультант', reviews: 'Отзывы и вопросы', watch: 'Ждут товар', seo: 'SEO', docs: 'Документы и реквизиты',
  cache: 'Кэш сайта', sections: 'Разделы и подгруппы', notify: 'Заявки в Telegram', exports: 'Авито и Яндекс Бизнес', feed: 'Фид товаров', set: 'Интеграции', users: 'Сотрудники и роли', audit: 'Журнал изменений',
};
