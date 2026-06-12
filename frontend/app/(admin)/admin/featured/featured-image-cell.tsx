type FeaturedImageCellProps = {
  imageUrl?: string | null;
  onPreview: (imageUrl: string) => void;
};

export default function FeaturedImageCell({
  imageUrl,
  onPreview,
}: FeaturedImageCellProps) {
  if (!imageUrl) {
    return <span className="text-xs text-muted-foreground">—</span>;
  }

  return (
    <button
      type="button"
      onClick={() => onPreview(imageUrl)}
      className="rounded border transition-opacity hover:opacity-80"
      aria-label="View featured banner image"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageUrl}
        alt="Featured banner"
        className="h-8 w-8 rounded object-cover"
      />
    </button>
  );
}
