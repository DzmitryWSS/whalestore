// Text that comes from a visitor and is put into a Telegram message sent with parse_mode "Markdown" (legacy).
// Unescaped _ * ` [ let the visitor format or link the message — and a single stray "_" (a name like "ivan_petrov")
// makes Telegram refuse the whole message ("can't parse entities"), so the manager never sees the request.
// Line breaks are flattened so a visitor cannot add lines that look like other fields (a fake «Телефон:»).
export const md = (value: unknown, max = 300): string =>
  String(value ?? '')
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .trim()
    .slice(0, max)
    .replace(/([_*`\[\\])/g, '\\$1');
