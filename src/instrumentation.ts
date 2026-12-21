export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") {
    return;
  }

  // Admin guards still bootstrap before granting access. Do not wake the database on public cold starts.
  if (process.env.READER_LAZY_ADMIN === "true") return;

  const { bootstrapSecureAuthAdmin } = await import("@/lib/auth/bootstrap-secure-auth-admin");
  await bootstrapSecureAuthAdmin();
}
