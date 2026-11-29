/** Divide un texto en palabras conservando espacios. */
export const words = (text: string) => text.split(/\s+/).filter(Boolean);
