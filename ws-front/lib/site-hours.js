// Default hours before configuration. Individual pickup hours come from the stores setting.
export const OPENS = '11:00'
export const CLOSES = '21:00'

/** «Ежедневно с 11:00 до 21:00» */
export const HOURS_TEXT = `Ежедневно с ${OPENS} до ${CLOSES}`
/** «ежедневно с 11:00 до 21:00» — inside a sentence */
export const HOURS_INLINE = `ежедневно с ${OPENS} до ${CLOSES}`
/** schema.org `openingHours`: «Mo-Su 11:00-21:00» */
export const OPENING_HOURS_SCHEMA = `Mo-Su ${OPENS}-${CLOSES}`
