import { requireAdminSession } from "@/modules/admin/authorization";
import { OutpostAdminConfigPage } from "@/components/admin/outpost-admin-pages";

export default async function AdminOutpostConfigPage() {
  await requireAdminSession();
  return <OutpostAdminConfigPage />;
}
