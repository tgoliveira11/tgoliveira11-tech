"use server";

import { redirect, forbidden } from "next/navigation";
import { readEnv } from "@/lib/env";
import { getOutpost } from "@/lib/outpost/outpost";
import { isAdminEmail, requireAdminSession } from "@/modules/admin/authorization";

export async function enqueueOutpostDeliveryCheck() {
  const { user } = await requireAdminSession();
  if (readEnv("EMAIL_PROVIDER")?.toLowerCase() === "outpost-server") throw new Error("Embedded delivery checks are disabled");
  const mode = readEnv("OUTPOST_ENCRYPTION_MODE");
  const keyId = readEnv("OUTPOST_ML_KEM_KEY_ID");
  if (
    readEnv("OUTPOST_DELIVERY_CHECK") !== "1" ||
    (mode !== "ml-kem-768" && mode !== "ml-kem-768-transition") ||
    !keyId ||
    !user.email ||
    !isAdminEmail(user.email)
  ) {
    forbidden();
  }

  await getOutpost().send({
    idempotencyKey: `outpost-delivery-check:${keyId}`,
    to: user.email,
    subject: "Outpost delivery check",
    text: "This is the manual delivery check for the ML-KEM-768 Outpost rollout.",
  });
  redirect("/admin/outpost/queue");
}
