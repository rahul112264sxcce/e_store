export function getRedirectPathForRole(role: string | undefined | null) {
  if (role === "delivery_agent") {
    return "/delivery";
  }

  if (role === "admin" || role === "super_admin") {
    return "/admin/users";
  }

  return "/";
}
