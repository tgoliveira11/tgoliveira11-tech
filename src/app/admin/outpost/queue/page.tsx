import { OutpostAdminQueuePage } from "@/components/admin/outpost-admin-pages";
import { readEnv } from "@/lib/env";
import { isAdminEmail, requireAdminSession } from "@/modules/admin/authorization";
import { enqueueOutpostDeliveryCheck } from "./delivery-check";

export default async function AdminOutpostQueuePage() {
  const { user } = await requireAdminSession();
  const mode = readEnv("OUTPOST_ENCRYPTION_MODE") ?? "none";
  const canCheckDelivery =
    readEnv("OUTPOST_DELIVERY_CHECK") === "1" &&
    (mode === "ml-kem-768" || mode === "ml-kem-768-transition") &&
    isAdminEmail(user.email);

  return (
    <>
      <p className="mb-4 text-sm">Queue encryption mode: {mode}</p>
      {canCheckDelivery && (
        <form action={enqueueOutpostDeliveryCheck} className="mb-4">
          <button className="rounded border px-3 py-2" type="submit">
            Queue delivery check to my email
          </button>
        </form>
      )}
      <OutpostAdminQueuePage />
    </>
  );
}
