export function getTokenExpiry(token: string): number {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(
      Buffer.from(base64, "base64").toString("utf-8")
    );
    return payload.exp * 1000;
  } catch {
    return 0;
  }
}

export function isTokenExpired(
  expiresAt: number | undefined,
  bufferMs = 60_000
): boolean {
  if (!expiresAt) return true;
  return Date.now() >= expiresAt - bufferMs;
}
