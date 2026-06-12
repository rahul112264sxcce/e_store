export const FEATURED_IMAGE_SIZE = 800;
export const MAX_FEATURED_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export type ImageDimensions = {
  width: number;
  height: number;
};

export function getImageDimensions(file: File): Promise<ImageDimensions> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read image dimensions"));
    };

    img.src = url;
  });
}

export function validateFeaturedImageFileBasics(file: File): string | null {
  if (!file.type.startsWith("image/")) {
    return "Please select a valid image file";
  }

  if (file.size > MAX_FEATURED_IMAGE_SIZE_BYTES) {
    return "Image must be smaller than 5MB";
  }

  return null;
}

export async function validateFeaturedBannerImage(
  file: File
): Promise<string | null> {
  const basicError = validateFeaturedImageFileBasics(file);
  if (basicError) {
    return basicError;
  }

  try {
    const { width, height } = await getImageDimensions(file);

    if (width !== FEATURED_IMAGE_SIZE || height !== FEATURED_IMAGE_SIZE) {
      return `Featured banner image must be exactly ${FEATURED_IMAGE_SIZE}×${FEATURED_IMAGE_SIZE} pixels (got ${width}×${height})`;
    }

    return null;
  } catch {
    return "Could not read image dimensions";
  }
}

export const FEATURED_IMAGE_HELPER_TEXT =
  "Required. Upload an exactly 800×800 image to ImageKit (max 5MB).";
