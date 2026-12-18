import "server-only";
import { isAuthorizedAdmin } from "@/modules/admin/is-authorized-admin";

export async function canAuthor(user: { id: string; email: string | null; role: string }) {
  return isAuthorizedAdmin(user);
}
