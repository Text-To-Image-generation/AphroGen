export const toCamelCase = (name: string): string =>
  name
    .replace(/[-_\s]+(.)?/g, (_, chr) => (chr ? chr.toUpperCase() : ""))
    .replace(/^(.)/, (m) => m.toLowerCase());

export const toKebabCase = (name: string): string =>
  name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[_\s]+/g, "-")
    .toLowerCase();

export const normalizeName = (name: string): string => name.replace(/[_\-\s]/g, "").toLowerCase();
