// /llms.txt — a short guide to the site for AI assistants and AI search (format: https://llmstxt.org): who the shop is, the key facts,
// the catalog sections and popular products with links, and where the conditions are written. Built from the live catalog and the
// admin FAQ, rebuilt at most once an hour. Only facts already published on the site go here.
import { axiosClient } from '@/http/axios'
import { SITE_URL, plainText } from '@/lib/seo'
import { catHref } from '@/lib/sections'
import { HOURS_INLINE } from '@/lib/site-hours'
import { SELLER } from '@/lib/legal-docs'
import { cleanTitle } from '@/lib/titles'
import { cheapestOffer } from '@/lib/pricing'

export const revalidate = 3600

const get = async (url, fallback) => {
  try { const { data } = await axiosClient.get(url); return data ?? fallback } catch { return fallback }
}
const link = (name, path, note) => `- [${name}](${SITE_URL}${path})${note ? `: ${note}` : ''}`
const rub = (n) => `${Math.round(n).toLocaleString('ru-RU').replace(/ /g, ' ')} ₽`

export async function GET() {
  const [categories, offers, faq] = await Promise.all([
    get('/category', []),
    get('/filtr/best-offers', {}),
    get('/settings/public/faq', []),
  ])
  const cats = (Array.isArray(categories) ? categories : []).filter(c => c?.slug && !c.hidden)
  const popular = [...(offers?.hits || []), ...(offers?.news || [])]
    .filter((p, i, a) => p?.slug && a.findIndex(x => x?.slug === p.slug) === i)
    .slice(0, 15)
  const questions = (Array.isArray(faq) ? faq : []).filter(x => x && String(x.q || '').trim() && String(x.a || '').trim()).slice(0, 15)

  const lines = [
    '# Whale Store (Вэйл Стор)',
    '',
    '> Магазин оригинальной техники в Санкт-Петербурге: смартфоны iPhone, Samsung и Google Pixel, ноутбуки, планшеты, наушники, смарт-часы, Dyson, аксессуары и Б/У техника с гарантией. Трейд-ин, рассрочка Халва 0-0-36, собственный сервисный центр, доставка по Санкт-Петербургу и России.',
    '',
    `Адрес: ${SELLER.addr} (м. Проспект Славы). Работаем ${HOURS_INLINE}. Телефон: ${SELLER.tel}. Почта: ${SELLER.mail}. Продавец: ${SELLER.short}, ИНН ${SELLER.inn}.`,
    'Гарантия 1 год на технику, 1 месяц на аксессуары, на Б/У — 1, 3 или 6 месяцев (указано в карточке). Цены в каталоге — при оплате наличными; при оплате картой, по QR-коду и в рассрочку итог показан при оформлении заказа.',
    '',
    '## Каталог',
    link('Весь каталог', '/catalog'),
    link('iPhone', '/catalog/iphone'),
    ...cats.map(c => link(c.name, catHref(c.slug))),
    link('Б/У техника', '/catalog/bu', 'проверенные устройства с гарантией'),
  ]
  if (popular.length) {
    lines.push('', '## Популярные товары')
    for (const p of popular) {
      const offer = cheapestOffer(p)
      lines.push(link(cleanTitle(p.title), `/product/${p.slug}`, offer?.price ? `от ${rub(offer.price)} (наличными)` : ''))
    }
  }
  lines.push(
    '',
    '## Услуги и условия',
    link('Трейд-ин', '/trade-in', 'старое устройство в зачёт нового, оценка в магазине'),
    link('Ремонт техники Apple', '/repair', 'бесплатная диагностика, цена до ремонта, гарантия 90 дней'),
    link('Рассрочка и кредит', '/rassrochka-i-kredit', 'Халва 0-0-36, Яндекс Сплит, Долями'),
    link('Доставка и оплата', '/delivery', 'курьер по СПб в день заказа, СДЭК и Почта России'),
    link('Гарантия', '/warranty'),
    link('Возврат и обмен', '/returns'),
    link('Контакты', '/contacts'),
    link('Отзывы покупателей', '/reviews'),
    link('Вопросы и ответы', '/faq'),
  )
  if (questions.length) {
    lines.push('', '## Частые вопросы')
    for (const x of questions) lines.push(`- **${plainText(x.q)}** ${plainText(x.a)}`)
  }
  lines.push('', '## Optional', link('Блог', '/blog'), link('Политика конфиденциальности', '/privacy'), '')

  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
