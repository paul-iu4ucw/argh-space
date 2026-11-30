// Dove tornare dopo l'accesso: solo percorsi interni al sito (niente indirizzi esterni, nemmeno con "//" o "\\").
export const safeNext = (n?: string) => (n && n.startsWith("/") && !n.startsWith("//") && !n.includes("\\") && !n.startsWith("/account/") ? n : "");
