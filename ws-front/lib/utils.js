import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Format color name: prefer English if available, fallback to Russian.
 * Handles cases like "Черный (Black)", "Black (Черный)", "Черный / Black", etc.
 */
export function formatColorName(colorName) {
  if (!colorName) return '';
  if (typeof colorName === 'object' && colorName !== null) {
    colorName = colorName.name || '';
  }
  if (typeof colorName !== 'string') return '';

  const raw = colorName.trim();
  if (!raw) return '';

  const hasCyrillic = /[а-яёА-ЯЁ]/i.test(raw);
  const hasLatin = /[a-zA-Z]/.test(raw);

  // If only Latin, only Cyrillic, or neither: return as is
  if (!hasCyrillic || !hasLatin) {
    return raw;
  }

  // 1. Parentheses: "Черный (Black)", "Black (Черный)", etc.
  const parenMatch = raw.match(/\(([^)]+)\)/);
  if (parenMatch) {
    const inside = parenMatch[1].trim();
    const outside = raw.replace(/\([^)]+\)/, '').trim();

    const insideHasLatin = /[a-zA-Z]/.test(inside);
    const insideHasCyrillic = /[а-яёА-ЯЁ]/i.test(inside);
    const outsideHasLatin = /[a-zA-Z]/.test(outside);
    const outsideHasCyrillic = /[а-яёА-ЯЁ]/i.test(outside);

    if (insideHasLatin && !insideHasCyrillic) {
      return inside;
    }
    if (outsideHasLatin && !outsideHasCyrillic) {
      return outside;
    }
    if (insideHasLatin) {
      return inside.replace(/[а-яёА-ЯЁ]/gi, '').trim();
    }
    if (outsideHasLatin) {
      return outside.replace(/[а-яёА-ЯЁ]/gi, '').trim();
    }
  }

  // 2. Delimiters: slash / or pipe | or comma , or dash -
  const delimiterMatch = raw.split(/[\/|,]|(\s+-\s+)/).map(s => s && s.trim()).filter(Boolean);
  if (delimiterMatch.length > 1) {
    const pureLatin = delimiterMatch.find(part => /[a-zA-Z]/.test(part) && !/[а-яёА-ЯЁ]/i.test(part));
    if (pureLatin) return pureLatin;

    const anyLatin = delimiterMatch.find(part => /[a-zA-Z]/.test(part));
    if (anyLatin) return anyLatin.replace(/[а-яёА-ЯЁ]/gi, '').trim();
  }

  // 3. Fallback: extract Latin segment
  const latinMatch = raw.match(/[a-zA-Z][a-zA-Z0-9\s-]*/);
  if (latinMatch && latinMatch[0].trim()) {
    return latinMatch[0].trim();
  }

  return raw;
}

