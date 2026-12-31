import { requireAdminSession } from "@/modules/admin/authorization";
import { SecureAuthAdminLocksPage } from "@/components/admin/secure-auth-core-pages";

export default async function AdminSecureAuthLocksPage() {
  await requireAdminSession();
  return <SecureAuthAdminLocksPage />;
}
