import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(price?: number | string | null) {
  if (price === null || price === undefined || isNaN(Number(price))) {
    return "Prix sur demande"
  }
  const numericPrice = typeof price === 'string' ? parseFloat(price) : price;
  
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(numericPrice).replace('XOF', 'FCFA').trim();
}

export function cleanCatalogIntro(raw?: string | null, fallback = "Formulation botanique artisanale, confectionnée dans le respect du terroir et des savoir-faire ancestraux de Casamance."): string {
  if (!raw) return fallback;
  const tagIdx = raw.search(/\[(Spécifications|Specifications|Actifs|Bienfaits|Provenance|Rituel)/i);
  let intro = (tagIdx !== -1 ? raw.slice(0, tagIdx) : raw).replace(/\s+/g, ' ').trim();
  intro = intro
    .replace(/Le catalogue la décrit comme\s+un(e)?\s+/gi, (_, fem) => (fem ? 'Une ' : 'Un '))
    .replace(/Le catalogue mentionne les variantes\s+/gi, 'Variantes disponibles : ')
    .replace(/Le catalogue (indique|présente)[^.]*\.\s*/gi, '')
    .replace(/^Variantes citées\s*:\s*/i, 'Variantes disponibles : ')
    .trim();
  return intro || fallback;
}
