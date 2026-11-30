// Codice di verifica di un attestato: SHA-256 dei dati fissati al rilascio. Se uno cambia, cambia il codice.
// Si ricalcola dal database, quindi non serve salvarlo. Cambiare questa formula invalida i codici già stampati.
import { createHash } from "node:crypto";
import type { CertData } from "./certificate";

export const certificateHash = (c: CertData) =>
  createHash("sha256").update(JSON.stringify(["argh-cert-v1", c.id, c.level, c.name, c.topics, c.issuedAt.toISOString()])).digest("hex");
export const certificateNumber = (id: number) => `ARGH-${String(id).padStart(5, "0")}`;
