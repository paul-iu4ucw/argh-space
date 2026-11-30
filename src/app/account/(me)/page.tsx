import type { Metadata } from "next";
import { ProfileSettings } from "../../account-forms";
import { requireMe } from "./me";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Account", robots: { index: false, follow: false } };

export default async function Profile() {
  const { user, lang } = await requireMe();
  return <ProfileSettings lang={lang} name={user.name} role={user.role ?? ""} institute={user.institute ?? ""} callsign={user.callsign ?? ""} club={user.club ?? ""} country={user.country ?? ""} locale={user.locale} />;
}
