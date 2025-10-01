export function toCamelCase(str) {
    return str
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+([a-z0-9])/g, (_, c) => c.toUpperCase());
}