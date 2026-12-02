-- Ultima attività dell'utente collegato (admin > Utenti).
ALTER TABLE "users" ADD COLUMN "last_seen_at" TIMESTAMP(3);
