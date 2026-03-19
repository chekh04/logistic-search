function capitalizeWords(str: string): string {
  return str.replace(/\b\w/g, (char) => char.toUpperCase());
}

export function stripPrefixAndCapitalize(value: string | null, prefix: string): string {
  if (value && value.startsWith(prefix)) {
    const strippedValue = value.substring(prefix.length).replace(/-/g, ' ');
    if (strippedValue.toLowerCase() === 'usa') {
      return 'USA';
    }
    return capitalizeWords(strippedValue);
  }
  return value || '';
}
