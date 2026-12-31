import { requireAdminSession } from "@/modules/admin/authorization";
import { OutpostAdminObservabilityPage } from "@/components/admin/outpost-admin-pages";

export default async function AdminOutpostObservabilityPage() {
  await requireAdminSession();
  return <OutpostAdminObservabilityPage />;
}
