export function validateImageFileBasics(file: File): string | null {
  if (!file.type.startsWith("image/")) {
    return "Please select a valid image file";
  }

  return null;
}

export async function validateProductImage(file: File): Promise<string | null> {
  return validateImageFileBasics(file);
}

export function getImageHelperText(): string {
  return "Upload a product image.";
}
