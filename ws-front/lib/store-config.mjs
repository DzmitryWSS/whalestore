import { pickupPoints } from './pickup-points.mjs'
import { HOURS_TEXT } from './site-hours.js'

export function storeConfig(data) {
    const points = pickupPoints.map(base => {
        const p = data?.points?.find?.(item => item?.id === base.id)
        const address = p?.address || base.address
        const metro = p?.metro || base.metro
        const original = address === base.address && metro === base.metro
        const query = encodeURIComponent('Санкт-Петербург, ' + address)
        return {
            id: base.id, address, metro, active: p?.active !== false, original,
            note: p?.note || '', hours: p?.hours || HOURS_TEXT,
            map: address === base.address ? base.map : 'https://yandex.ru/maps/2/saint-petersburg/?text=' + query,
            widget: 'https://yandex.ru/map-widget/v1/?text=' + query,
        }
    })
    const count = points.filter(p => p.active).length
    return {
        points, banner: data?.banner !== false, title: data?.title || 'Мы открылись на Невском',
        commonHours: points[0].hours === points[1].hours ? points[0].hours : '',
        count, label: ['Временно недоступен', '1 магазин', '2 магазина'][count],
    }
}
