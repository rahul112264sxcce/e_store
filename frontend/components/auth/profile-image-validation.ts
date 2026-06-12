const MAX_PROFILE_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export function validateProfileImage(file: File): string | null {
  if (!file.type.startsWith("image/")) {
    return "Please select a valid image file";
  }

  if (file.size > MAX_PROFILE_IMAGE_SIZE_BYTES) {
    return "Image must be 5 MB or smaller";
  }

  return null;
}
