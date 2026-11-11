// Категории разбора прайса по умолчанию (из тестовой админки, версия 51 → defRules). В админке правятся и сохраняются в настройке tg.rules.
// v2 — версия набора: у сохранённых категорий с меньшей версией недостающие флаги и строки подмешиваются (pricelist.controller → rulesOf), правки менеджера не затираются.
export const RULES_VERSION = 5;
export type PLRule = { id: string; name: string; match: string; sim: 'apple' | 'text' | 'conn' | 'none'; strict?: boolean; tokens?: boolean; watch?: boolean; fit?: boolean; gw?: boolean; dy?: boolean; fallback?: boolean; v2?: number; models: string; aliases: string; markup: number; esim16?: string; esim17?: string };

export const DEFAULT_RULES: PLRule[] = [
  {
    "id": "iphone",
    "name": "iPhone",
    "match": "iphone, айфон",
    "sim": "apple",
    "models": "17 air = iPhone Air",
    "aliases": "orange, оранжевый, орандж = Cosmic Orange\nblue, синий, дип блю = Deep Blue\nsilver, серебро, серебристый = Silver\nsky blue, голубой, скай = Sky Blue\ngold, золотой = Light Gold\nburg, burgundy, бордовый, бордо = Burgundy\nblack, черный, чёрный = Black\nwhite, белый = White",
    "esim16": "US, PR",
    "esim17": "US, PR, CA, JP, MX, AE, SA, BH, KW, QA, OM",
    "markup": 0,
    "v2": 5
  },
  {
    "id": "gwatch",
    "name": "Galaxy Watch",
    "match": "samsung galaxy watch, galaxy watch",
    "sim": "none",
    "strict": true,
    "watch": true,
    "gw": true,
    "v2": 5,
    "models": "sm-l705 = Samsung Galaxy Watch Ultra (2025)\nsm-l715 = Samsung Galaxy Watch Ultra 2\nsm-l500 = Samsung Galaxy Watch8 Classic\nsm-l320, sm-l330 = Samsung Galaxy Watch8\nsm-l340, sm-l350 = Samsung Galaxy Watch9\ngalaxy watch 8 ultra, watch 8 ultra, galaxy watch ultra, watch ultra = Samsung Galaxy Watch Ultra (2025)\nwatch ultra2, watch ultra 2, galaxy watch ultra 2 = Samsung Galaxy Watch Ultra 2\ngalaxy watch 8 classic, watch 8 classic = Samsung Galaxy Watch8 Classic\ngalaxy watch 8, watch 8 = Samsung Galaxy Watch8\ngalaxy watch 9, watch 9 = Samsung Galaxy Watch9",
    "aliases": "silver = Silver | Titanium Silver\nwhite = White | Titanium White\ngray, grey = Gray | Titanium Gray\nblue = Blue | Titanium Blue\nwhite gold = White Gold",
    "markup": 0
  },
  {
    "id": "samsung",
    "name": "Samsung",
    "match": "samsung, galaxy",
    "sim": "text",
    "strict": true,
    "v2": 5,
    "models": "fold7, z fold 7 = Samsung Galaxy Z Fold7\nflip8, z flip 8 = Samsung Galaxy Z Flip8\nfold8, z fold 8 = Samsung Galaxy Z Fold8\nfold8 ultra, z fold 8 ultra = Samsung Galaxy Z Fold8 Ultra",
    "aliases": "синий = Blue\nчерный, чёрный = Black | Graphite\nтемно-синий, тёмно-синий = Navy\nголубой, ice blue, iceblue, icyblue = Icy Blue\njet black = Jetblack\nwhitesilver = White Silver\nsilver blue = Silverblue\nlavander = Lavender\nblue = Sky Blue\nviolet = Cobalt Violet\nsilver = Silver Shadow\nбелый = White\nсерый = Gray\nфиолетовый = Violet | Blueberry\nрозовый = Pink\nсеребристый = Silver Shadow",
    "markup": 0
  },
  {
    "id": "ipad",
    "name": "iPad",
    "match": "ipad",
    "sim": "conn",
    "strict": true,
    "v2": 5,
    "models": "air m4 11, ipad air m4 11 = iPad Air 8 11\nair m4 13, ipad air m4 13 = iPad Air 8 13\nair m3 11, ipad air m3 11 = iPad Air 7 11\nair m3 13, ipad air m3 13 = iPad Air 7 13\nair 11 m3 = iPad Air 7 11\nair 13 m3 = iPad Air 7 13\nair 11 m4 = iPad Air 8 11\nair 13 m4 = iPad Air 8 13\nipad air 11 m3 = iPad Air 7 11\nipad air 13 m3 = iPad Air 7 13\nipad air 11 m4 = iPad Air 8 11\nipad air 13 m4 = iPad Air 8 13",
    "aliases": "синий, голубой = Blue\nсеребристый, серебро = Silver\nжелтый, жёлтый = Yellow\nфиолетовый, puple, purpur = Purple\nрозовый = Pink\nстарлайт, сияющая звезда, звездный = Starlight\ngray, grey, spacegray, space grey, серый космос = Space Gray\nblack, spaceblack, черный космос, чёрный космос = Space Black",
    "markup": 0
  },
  {
    "id": "mac",
    "name": "MacBook и Mac",
    "match": "macbook, apple macbook, imac, mac mini, mac studio",
    "sim": "none",
    "strict": true,
    "tokens": true,
    "v2": 5,
    "models": "",
    "aliases": "полночь, тёмная полночь, темная полночь = Midnight\nстарлайт, светлая звезда, сияющая звезда = Starlight\nсеребристый, серебро = Silver\nskyblue, небесно-голубой, голубой = Sky Blue\nspaceblack, черный космос, чёрный космос = Space Black\nspacegray, space grey, серый космос = Space Gray",
    "markup": 0
  },
  {
    "id": "watch",
    "name": "Apple Watch",
    "match": "apple watch, watch",
    "sim": "none",
    "strict": true,
    "tokens": true,
    "watch": true,
    "v2": 5,
    "models": "s11, series 11 = Apple Watch Series 11\ns12, series 12 = Apple Watch Series 12",
    "aliases": "rose = Rose Gold\nspace grey = Space Gray\njetblack = Jet Black\nmidnight midnight = Midnight\nblack ocean band = Black Black Ocean Band\nblack black titanium milanese loop, black milanese loop = Black Black Milanese Loop\nblack black charcoal loop = Black Black/Charcoal Trail Loop\nnatural bright blue = Natural Blue Trail Loop\nnatural light blue alpine loop = Natural Blue Alpine Loop\ngold = Light Gold",
    "markup": 0
  },
  {
    "id": "airpods",
    "name": "AirPods и аудио",
    "match": "airpods, apple airpods, beats, наушники",
    "sim": "none",
    "strict": true,
    "tokens": true,
    "v2": 5,
    "models": "airpods 4 with anc, airpods 4 nc, airpods 4 шумоподавление, airpods 4 с шумоподавлением = AirPods 4 ANC\nairpods 5 wireless charging, airpods 5 беспроводная = AirPods 5 Wireless",
    "aliases": "полночь, тёмная полночь, темная полночь = Midnight\nстарлайт, светлый, сияющая звезда = Starlight\nсиний, голубой = Blue\nфиолетовый = Purple\nоранжевый = Orange\nбелый = White",
    "markup": 0
  },
  {
    "id": "rayban",
    "name": "Ray-Ban Meta",
    "match": "ray-ban, rayban, meta ray-ban",
    "sim": "none",
    "strict": true,
    "tokens": true,
    "fit": true,
    "v2": 5,
    "models": "",
    "aliases": "матовый черный, матовая черная, matte = Matte Black\nглянцевый черный, глянцевая черная = Shiny Black",
    "markup": 0
  },
  {
    "id": "dyson",
    "name": "Dyson",
    "match": "dyson",
    "sim": "none",
    "strict": true,
    "tokens": true,
    "dy": true,
    "v2": 5,
    "models": "бархатная дорожная сумка = Dyson Бархатная дорожная сумка",
    "aliases": "ceramic apricot = Apricot Topaz\nvinca blue topaz orange = Vinca Blue/Topaz\nceramic pink rose gold = Ceramic Pink",
    "markup": 0
  },
  {
    "id": "cams",
    "name": "Камеры и DJI",
    "match": "gopro, insta360, dji, fujifilm, instax, canon, kodak, sony, nikon",
    "sim": "none",
    "strict": true,
    "tokens": true,
    "v2": 5,
    "models": "",
    "aliases": "standart = Standard\nblack = Black | Graphite Black",
    "markup": 0
  },
  {
    "id": "other",
    "name": "Остальное",
    "match": "",
    "sim": "none",
    "models": "",
    "aliases": "",
    "markup": 0,
    "fallback": true
  }
] as PLRule[];
