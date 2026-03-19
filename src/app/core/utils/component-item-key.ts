function toSnakeCase(str: string): string {
  if (!str) return '';
  return str
    .replace(/\s+/g, '_')
    .replace(/[A-Z]/g, (letter) => `_${letter?.toLowerCase()}`)
    .replace(/__+/g, '_')
    .replace(/^_/, '');
}

export function componentItemKey(place: string, name: string): string {
  return (place ? place.toUpperCase() + '.' : 'GENERAL.') + toSnakeCase(name)?.toUpperCase();
}
