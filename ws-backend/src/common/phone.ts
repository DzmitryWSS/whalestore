// One phone-number form for the whole API: digits only, Russian numbers as 7XXXXXXXXXX ("8 999 …", "+7 (999) …" and "999 …" are the same person).
export const normPhone = (raw: string) => {
  let d = String(raw || '').replace(/\D/g, '');
  if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1);
  if (d.length === 10) d = '7' + d;
  return d;
};
