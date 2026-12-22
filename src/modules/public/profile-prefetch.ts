// Server components resolve the rollout switch before handing props to Link.
export function profilePrefetch(preload = false) {
  if (process.env.READER_PROFILE_PREFETCH === "off") return false;
  return preload || undefined;
}
