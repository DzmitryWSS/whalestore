import { toast } from 'sonner'

// v2.html: "Сохранено в избранном  Избранное" — dark pill with a link action
export function toastSaved(push) {
  toast('Сохранено в избранном', {
    action: { label: 'Избранное', onClick: () => push('/favorites') },
  })
}

export function toastRemoved() {
  toast('Удалено из избранного')
}
