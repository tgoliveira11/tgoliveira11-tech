import { requireAdminSession } from "@/modules/admin/authorization";
import { OutpostAdminPanelPage } from "@/components/admin/outpost-admin-pages";

export default async function AdminOutpostPanelPage() {
  await requireAdminSession();
  return <OutpostAdminPanelPage />;
}
