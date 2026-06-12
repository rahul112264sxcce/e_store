const fallbackImage = "/products/product_1.webp"

export function getSafeImageSrc(image?: string | null) {
  const value = image?.trim()

  if (!value) {
    return fallbackImage
  }

  if (value.startsWith("/")) {
    return value
  }

  try {
    const url = new URL(value)
    return url.protocol === "http:" || url.protocol === "https:"
      ? value
      : fallbackImage
  } catch {
    return fallbackImage
  }
}
