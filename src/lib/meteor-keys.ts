import { randomBytes } from "node:crypto";

// Chiavi API delle stazioni Meteor: nel database si conserva solo l'hash (lo stesso sha256 delle stazioni RFI, vedi rfi-keys.ts).
export { hashKey } from "./rfi-keys";
export const newMeteorKey = () => `argh_met_${randomBytes(32).toString("base64url")}`;
