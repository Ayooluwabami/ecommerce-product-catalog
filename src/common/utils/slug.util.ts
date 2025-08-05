export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/[\s_-]+/g, '-') // Replace spaces and underscores with hyphens
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
}

export function generateSKU(name: string, variant?: string): string {
  const baseSKU = name
    .toUpperCase()
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, '-')
    .substring(0, 10);
    
  const variantSKU = variant 
    ? variant.toUpperCase().replace(/[^\w]/g, '').substring(0, 5)
    : '';
    
  const timestamp = Date.now().toString().slice(-4);
  
  return `${baseSKU}${variantSKU ? '-' + variantSKU : ''}-${timestamp}`;
}