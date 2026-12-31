import { requireAdminSession } from "@/modules/admin/authorization";
import { SecureAuthAdminConfigPage } from "@/components/admin/secure-auth-core-pages";

export default async function AdminSecureAuthConfigPage() {
  await requireAdminSession();
  return <SecureAuthAdminConfigPage />;
}
