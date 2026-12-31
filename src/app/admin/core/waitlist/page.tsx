import { requireAdminSession } from "@/modules/admin/authorization";
import { SecureAuthAdminWaitlistPage } from "@/components/admin/secure-auth-core-pages";

export default async function AdminSecureAuthWaitlistPage() {
  await requireAdminSession();
  return <SecureAuthAdminWaitlistPage />;
}
