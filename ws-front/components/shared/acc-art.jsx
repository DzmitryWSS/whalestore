import { NEXT_PUBLIC_URL } from '@/http/axios'
import { subOf } from '@/lib/accessories-data'

// Drawings for accessories without photos (ported from v2.html accArt)
const G = {
  case: <><rect x="30" y="8" width="40" height="84" rx="10" fill="#E6EEF6" fillOpacity=".7" stroke="#9FB0C6" strokeWidth="2" /><rect x="35" y="13" width="15" height="17" rx="5" fill="none" stroke="#9FB0C6" strokeWidth="2" /><circle cx="50" cy="56" r="11" fill="none" stroke="#9FB0C6" strokeWidth="1.5" strokeDasharray="3 2" /></>,
  glass: <><rect x="30" y="8" width="40" height="84" rx="10" fill="#EAF2FB" stroke="#9FB0C6" strokeWidth="2" /><path d="M38 22l14-8M38 40l26-16M42 56l22-13" stroke="#fff" strokeWidth="3" strokeLinecap="round" /><rect x="44" y="12" width="12" height="3" rx="1.5" fill="#9FB0C6" /></>,
  charger: <><rect x="28" y="30" width="44" height="44" rx="10" fill="#F2F2F0" stroke="#B9C1CD" strokeWidth="2" /><rect x="42" y="18" width="5" height="14" rx="2" fill="#B9C1CD" /><rect x="53" y="18" width="5" height="14" rx="2" fill="#B9C1CD" /><rect x="44" y="50" width="12" height="5" rx="2.5" fill="#9AA7BD" /></>,
  cable: <><path d="M24 76c0-20 16-20 26-34s22-14 26-26" fill="none" stroke="#D5DAE2" strokeWidth="6" strokeLinecap="round" /><rect x="16" y="74" width="16" height="18" rx="4" fill="#C9D0DB" /><rect x="70" y="8" width="16" height="18" rx="4" fill="#C9D0DB" /></>,
  magsafe: <><circle cx="50" cy="44" r="28" fill="#F2F4F7" stroke="#C9D0DB" strokeWidth="2" /><circle cx="50" cy="44" r="16" fill="none" stroke="#9AA7BD" strokeWidth="2" /><path d="M50 72v20" stroke="#D5DAE2" strokeWidth="5" strokeLinecap="round" /></>,
  tracker: <><circle cx="50" cy="50" r="30" fill="#FAFBFC" stroke="#C9D0DB" strokeWidth="2" /><circle cx="50" cy="50" r="20" fill="#E9ECF1" /><path d="M44 46a6 6 0 0 1 12 0c0 6-6 10-6 10s-6-4-6-10z" fill="#9AA7BD" /></>,
}

export default function AccArt({ sub, size = 120 }) {
  const w = Math.round(size * 0.8)
  return (
    <svg className="pa" width={w} height={w} viewBox="0 0 100 100" aria-hidden="true">
      {G[sub] || <><rect x="18" y="18" width="64" height="64" rx="16" fill="#DDE2EA" stroke="#B9C1CD" /><circle cx="50" cy="50" r="12" fill="#fff" fillOpacity=".5" /></>}
    </svg>
  )
}

// thumbnail of an accessory: API photo, or the drawing for static ones
export function AccThumb({ a, size = 48 }) {
  const path = a?.variants?.[0]?.images?.[0]?.path
  if (path) return <img src={`${NEXT_PUBLIC_URL}/${path.replace(/^\//, '')}`} alt="" style={{ mixBlendMode: 'multiply' }} />
  return <AccArt sub={subOf(a)} size={size} />
}
