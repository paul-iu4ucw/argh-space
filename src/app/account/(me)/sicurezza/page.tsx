import type { Metadata } from "next";
import { TwoFactor } from "../../../two-factor";
import { DeleteAccount } from "../../../delete-account";
import { EmailSettings, PasswordSettings } from "../../../account-forms";
import { requireMe } from "../me";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Sicurezza · Security", robots: { index: false, follow: false } };

export default async function Security() {
  const { user, lang } = await requireMe();
  const pendingEmail = user.newEmail && user.newEmailExpires && user.newEmailExpires > new Date() ? user.newEmail : null;
  return (
    <>
      <div className="acp-duo">
        <PasswordSettings lang={lang} twofa={user.totpEnabled} />
        <EmailSettings lang={lang} email={user.email} pendingEmail={pendingEmail} twofa={user.totpEnabled} />
      </div>
      <TwoFactor scope="user" enabled={user.totpEnabled} lang={lang} />
      <DeleteAccount lang={lang} twofa={user.totpEnabled} />
    </>
  );
}
