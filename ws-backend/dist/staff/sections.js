"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SECTION_TITLES = exports.canAccess = exports.ROLE_SECTIONS = void 0;
exports.ROLE_SECTIONS = {
    MANAGER: ['dash', 'leads', 'orders', 'customers', 'goods', 'used', 'trade', 'repair', 'watch', 'reviews', 'promos'],
    CONTENT: ['dash', 'goods', 'show', 'sections', 'banners', 'content', 'faq', 'reviews', 'seo', 'docs', 'used'],
};
const canAccess = (role, section) => {
    if (role === 'OWNER')
        return true;
    if (!section)
        return true;
    return (exports.ROLE_SECTIONS[role] || []).includes(section);
};
exports.canAccess = canAccess;
exports.SECTION_TITLES = {
    dash: 'Обзор', leads: 'Заявки', orders: 'Заказы', customers: 'Клиенты', reports: 'Отчёты', goods: 'Товары', show: 'Витрина и порядок',
    tg: 'Прайсы из Telegram', price: 'Цены и оплата', used: 'Б/У техника', banners: 'Акции и баннеры', promos: 'Промокоды',
    trade: 'Трейд-ин', repair: 'Ремонт', svc: 'Услуги и гарантия', delivery: 'Доставка', content: 'Тексты и контакты',
    faq: 'FAQ и консультант', reviews: 'Отзывы и вопросы', watch: 'Ждут товар', seo: 'SEO', docs: 'Документы и реквизиты',
    cache: 'Кэш сайта', sections: 'Разделы и подгруппы', notify: 'Заявки в Telegram', exports: 'Авито и Яндекс Бизнес', set: 'Интеграции', users: 'Сотрудники и роли', audit: 'Журнал изменений',
};
//# sourceMappingURL=sections.js.map