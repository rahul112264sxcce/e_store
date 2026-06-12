type CategoryImageCellProps = {
  name: string;
  imageUrl?: string | null;
  onPreview: (imageUrl: string, name: string) => void;
};

export default function CategoryImageCell({
  name,
  imageUrl,
  onPreview,
}: CategoryImageCellProps) {
  if (!imageUrl) {
    return <span className="text-xs text-muted-foreground">—</span>;
  }

  return (
    <button
      type="button"
      onClick={() => onPreview(imageUrl, name)}
      className="rounded border transition-opacity hover:opacity-80"
      aria-label={`View image for ${name}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageUrl}
        alt={name}
        className="h-8 w-8 rounded object-cover"
      />
    </button>
  );
}
