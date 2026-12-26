export const pickupPoints = [
    { id: 'bukharest', address: 'Бухарестская, 94к1', metro: 'Проспект Славы', active: true, map: 'https://yandex.ru/maps/2/saint-petersburg/?pt=30.391443,59.861169&z=17&l=map' },
    { id: 'nevsky', address: 'Невский проспект, д. 150', metro: 'Площадь Восстания', active: true, map: 'https://yandex.ru/maps/2/saint-petersburg/?pt=30.372965,59.928298&z=18&l=map' },
]

export function selectedPickup(id) {
    return pickupPoints.find(point => point.id === id && point.active)
}

const pickupKey = 'whale.pickup'

let temporaryPickup

export function rememberPickup(id) {
    if (!selectedPickup(id)) return false
    temporaryPickup = id
    try {
        sessionStorage.setItem(pickupKey, id)
    } catch {
        // Keep the choice in memory if browser storage is unavailable.
    }
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('whale:pickup'))
    return true
}

export function savedPickup() {
    if (temporaryPickup) return selectedPickup(temporaryPickup)
    try {
        return selectedPickup(sessionStorage.getItem(pickupKey))
    } catch {
        return undefined
    }
}
