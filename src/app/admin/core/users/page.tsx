import { requireAdminSession } from "@/modules/admin/authorization";
import { SecureAuthAdminUsersPage } from "@/components/admin/secure-auth-core-pages";

export default async function AdminSecureAuthUsersPage() {
  await requireAdminSession();
  return <SecureAuthAdminUsersPage />;
}
