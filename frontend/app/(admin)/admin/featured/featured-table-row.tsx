import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TableCell, TableRow } from "@/components/ui/table";
import FeaturedImageCell from "./featured-image-cell";

type FeaturedTableRowProps = {
  banner: FeaturedBanner;
  index: number;
  currentPage: number;
  rowsPerPage: number;
  onPreviewImage: (imageUrl: string) => void;
  onDelete: (banner: FeaturedBanner) => void;
  onEdit: (banner: FeaturedBanner) => void;
};

export default function FeaturedTableRow({
  banner,
  index,
  currentPage,
  rowsPerPage,
  onPreviewImage,
  onDelete,
  onEdit,
}: FeaturedTableRowProps) {
  return (
    <TableRow className="hover:bg-muted/50 p-0">
      <TableCell>{(currentPage - 1) * rowsPerPage + index + 1}</TableCell>
      <TableCell>
        <FeaturedImageCell
          imageUrl={banner.image_url}
          onPreview={onPreviewImage}
        />
      </TableCell>
      <TableCell>{banner.redirect_url || "—"}</TableCell>
      <TableCell>
        <Badge variant={banner.is_active ? "default" : "outline"}>
          {banner.is_active ? "Active" : "Inactive"}
        </Badge>
      </TableCell>
      <TableCell>
        {banner.created_at
          ? new Date(banner.created_at).toLocaleDateString()
          : "—"}
      </TableCell>
      <TableCell>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className="flex items-center justify-center px-3 py-0"
            >
              <span>...</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-10" align="center">
            <DropdownMenuGroup>
              <DropdownMenuItem
                onClick={() => onEdit(banner)}
                className="focus:text-green-500 hover:text-green-500"
              >
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => onDelete(banner)}
                className="focus:text-red-500 hover:text-red-500"
              >
                Delete
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
}
