import { PublicNotFound } from "@/components/public/public-not-found";
import { getProfileConfig } from "@/modules/public/profile-config";

export default async function NotFound() {
  return <PublicNotFound config={await getProfileConfig()} />;
}
