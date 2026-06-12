export function getProductAvailabilityLabel(
  isActive: boolean | undefined,
  stockQuantity: number
): string | null {
  if (isActive === false) {
    return "Unavailable"
  }

  if (stockQuantity <= 0) {
    return "Out of stock"
  }

  return null
}

export function canPurchaseProduct(
  isActive: boolean | undefined,
  stockQuantity: number
): boolean {
  return isActive !== false && stockQuantity > 0
}
