"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toPublic = exports.SETTING_KEYS = void 0;
exports.SETTING_KEYS = {
    price: { section: 'price', public: true },
    tradein: { section: 'trade', public: true },
    svc: { section: 'svc', public: true },
    content: { section: 'content', public: true },
    home: { section: 'show', public: true },
    delivery: { section: 'delivery', public: true },
    faq: { section: 'faq', public: true },
    bot: { section: 'faq', public: true },
    seo: { section: 'seo', public: true },
    legal: { section: 'docs', public: true },
    repair: { section: 'repair', public: true },
    so: { section: 'content', public: true },
    tg: { section: 'tg', public: false },
    notify: { section: 'notify', public: false },
    exports: { section: 'exports', public: false },
    feeds: { section: 'set', public: false },
};
const toPublic = (key, value) => {
    if (key === 'bot')
        return { greet: value?.greet || '' };
    return value;
};
exports.toPublic = toPublic;
//# sourceMappingURL=settings.keys.js.map