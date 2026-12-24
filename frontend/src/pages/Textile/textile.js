const aliases = new Map([
  ['bed-linen', 'textile-home'],
  ['natural-fabrics', 'textile-fabrics'],
  ['bath-towels', 'textile-towels'],
  ['duvet-covers', 'textile-blankets'],
  ['drapery-curtains', 'textile-curtains'],
  ['table-linen', 'textile-tablecloths'],
  ['fabrics-craft', 'textile-sewing'],
  ['home-blankets', 'textile-blankets'],
  ['sleep-pillows', 'textile-pillows'],
  ['mattress-protectors', 'textile-mattresses'],
])

export function canonicalTextileCategory(value) {
  const slug = String(value || '').trim().toLowerCase()
  return aliases.get(slug) || slug
}
