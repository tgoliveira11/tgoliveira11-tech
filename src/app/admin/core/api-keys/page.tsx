import { requireAdminSession } from "@/modules/admin/authorization";
import { SecureAuthAdminApiKeysPage } from "@/components/admin/secure-auth-core-pages";

export default async function AdminSecureAuthApiKeysPage() {
  await requireAdminSession();
  return <SecureAuthAdminApiKeysPage />;
}
