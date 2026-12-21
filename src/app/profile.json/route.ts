import { getProfileConfig } from "@/modules/public/profile-config";
import { profileJsonResponse } from "@/modules/public/profile-json-response";
import { validateProfessionalCanon } from "@/modules/public/professional-profile.schema";

export async function GET(request: Request) {
  validateProfessionalCanon();
  const { baseUrl } = await getProfileConfig();
  const response = profileJsonResponse(baseUrl, request.headers.get("if-none-match"));

  return new Response(response.body, {
    status: response.status,
    headers: response.headers,
  });
}
