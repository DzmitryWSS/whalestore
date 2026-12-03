import {
  LayoutDashboard, Inbox, ShoppingCart, Users, BarChart3, Package, LayoutGrid, Send, BadgePercent, Smartphone, Megaphone,
  Ticket, ArrowLeftRight, Wrench, Settings2, Truck, Type, MessageCircleQuestion, Star, Bell, Search, FileText,
  Plug, Download, UserCog, History, Database, ListTree, FileSpreadsheet, Cable,
} from "lucide-react"

// Sections of the admin panel — same groups and order as v2/admin.html
export const ADMIN_NAV = [
  { k: "dash", t: "Обзор", href: "/admin", icon: LayoutDashboard },
  { hdr: "Продажи" },
  { k: "leads", t: "Заявки", href: "/admin-leads", icon: Inbox, badge: "newLeads" },
  { k: "orders", t: "Заказы", href: "/admin-orders", icon: ShoppingCart, badge: "newOrders" },
  { k: "customers", t: "Клиенты", href: "/admin-customers", icon: Users },
  { k: "reports", t: "Отчёты", href: "/admin-reports", icon: BarChart3 },
  { hdr: "Каталог" },
  { k: "goods", t: "Товары", href: "/admin-product", icon: Package },
  { k: "acc", t: "Аксессуары", href: "/admin-acc", icon: Cable },
  { k: "show", t: "Витрина и порядок", href: "/admin-show", icon: LayoutGrid },
  { k: "sections", t: "Разделы и подгруппы", href: "/admin-sections", icon: ListTree },
  { k: "tg", t: "Прайсы из Telegram", href: "/admin-tg", icon: Send },
  { k: "price", t: "Цены и оплата", href: "/admin-price", icon: BadgePercent },
  { k: "used", t: "Б/У техника", href: "/admin-used", icon: Smartphone },
  { k: "banners", t: "Акции и баннеры", href: "/admin-banners", icon: Megaphone },
  { k: "promos", t: "Промокоды", href: "/admin-promos", icon: Ticket },
  { hdr: "Сервис" },
  { k: "trade", t: "Трейд-ин", href: "/admin-trade", icon: ArrowLeftRight },
  { k: "repair", t: "Ремонт", href: "/admin-repair", icon: Wrench },
  { k: "svc", t: "Услуги и гарантия", href: "/admin-svc", icon: Settings2 },
  { k: "delivery", t: "Доставка", href: "/admin-delivery", icon: Truck },
  { hdr: "Контент" },
  { k: "content", t: "Тексты и контакты", href: "/admin-content", icon: Type },
  { k: "faq", t: "FAQ и консультант", href: "/admin-faq", icon: MessageCircleQuestion },
  { k: "reviews", t: "Отзывы и вопросы", href: "/admin-reviews", icon: Star, badge: "pendingReviews" },
  { k: "watch", t: "Ждут товар", href: "/admin-watch", icon: Bell },
  { k: "seo", t: "SEO", href: "/admin-seo", icon: Search },
  { k: "docs", t: "Документы и реквизиты", href: "/admin-docs", icon: FileText },
  { hdr: "Система" },
  { k: "notify", t: "Заявки в Telegram", href: "/admin-notify", icon: Bell },
  { k: "exports", t: "Авито и Яндекс", href: "/admin-exports", icon: Download },
  { k: "feed", t: "Фид товаров", href: "/admin-feed", icon: FileSpreadsheet },
  { k: "cache", t: "Кэш сайта", href: "/admin-cache", icon: Database },
  { k: "set", t: "Интеграции", href: "/admin-set", icon: Plug },
  { k: "users", t: "Сотрудники и роли", href: "/admin-users", icon: UserCog },
  { k: "audit", t: "Журнал изменений", href: "/admin-audit", icon: History },
]

// справочники товарной базы (старые страницы админки)
export const DICT_NAV = [
  { t: "Цены (таблица)", href: "/admin-product-price" },
  { t: "Модели", href: "/product-model" },
  { t: "Категории", href: "/category" },
  { t: "Бренды", href: "/brand" },
  { t: "Баннеры (главная)", href: "/banner" },
  { t: "Состояния", href: "/condition" },
  { t: "Цвета", href: "/color" },
  { t: "Память", href: "/memory" },
  { t: "Сим карты", href: "/admin-sim" },
  { t: "Категории блога", href: "/blog-category" },
  { t: "Блог", href: "/admin-blog" },
  { t: "Преимущества", href: "/admin-advantage" },
]

export const titleOf = (pathname) => {
  const hit = ADMIN_NAV.find(n => n.href === pathname) || DICT_NAV.find(n => n.href === pathname)
  return hit?.t || "Обзор"
}
