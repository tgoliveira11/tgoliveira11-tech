import { requireAdminSession } from "@/modules/admin/authorization";
import { SecureAuthAdminPanelPage } from "@/components/admin/secure-auth-core-pages";

export default async function AdminSecureAuthPanelPage() {
  await requireAdminSession();
  return <SecureAuthAdminPanelPage />;
}
