import { requireAdminSession } from "@/modules/admin/authorization";
import { SecureAuthAdminInvitesPage } from "@/components/admin/secure-auth-core-pages";

export default async function AdminSecureAuthInvitesPage() {
  await requireAdminSession();
  return <SecureAuthAdminInvitesPage />;
}
