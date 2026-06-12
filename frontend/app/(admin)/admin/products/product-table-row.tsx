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
import CategoryImageCell from "../categories/category-image-cell";
import { formatInrPrice } from "@/lib/cart";

type ProductTableRowProps = {
  product: Product;
  index: number;
  currentPage: number;
  rowsPerPage: number;
  onPreviewImage: (imageUrl: string, name: string) => void;
  onView: (product: Product) => void;
  onEdit?: (product: Product) => void;
  onDelete: (product: Product) => void;
};

export default function ProductTableRow({
  product,
  index,
  currentPage,
  rowsPerPage,
  onPreviewImage,
  onView,
  onEdit,
  onDelete,
}: ProductTableRowProps) {
  return (
    <TableRow className="hover:bg-muted/50 p-0">
      <TableCell>{(currentPage - 1) * rowsPerPage + index + 1}</TableCell>
      <TableCell>
        <CategoryImageCell
          name={product.name}
          imageUrl={product.image_url}
          onPreview={onPreviewImage}
        />
      </TableCell>
      <TableCell className="max-w-[160px] font-medium">
        <span className="block truncate" title={product.name}>
          {product.name}
        </span>
      </TableCell>
      <TableCell className="max-w-[140px]">
        <span
          className="block truncate"
          title={product.category_name || "—"}
        >
          {product.category_name || "—"}
        </span>
      </TableCell>
      <TableCell>{formatInrPrice(Number(product.price))}</TableCell>
      <TableCell>{product.stock_quantity}</TableCell>
      <TableCell>
        <Badge variant={product.is_active ? "default" : "secondary"}>
          {product.is_active ? "Active" : "Inactive"}
        </Badge>
      </TableCell>
      <TableCell>
        <Badge variant={product.is_featured ? "default" : "outline"}>
          {product.is_featured ? "Featured" : "Normal"}
        </Badge>
      </TableCell>
      <TableCell className="max-w-[180px]">
        <p
          className="truncate text-sm text-muted-foreground"
          title={product.description || "—"}
        >
          {product.description || "—"}
        </p>
      </TableCell>
      <TableCell>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className="flex items-center justify-center py-0 px-3"
            >
              <span>...</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-10" align="center">
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => onView(product)} className="focus:text-blue-500 hover:text-blue-500">
                View
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit?.(product)} className="focus:text-green-500 hover:text-green-500">
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDelete(product)} className="focus:text-red-500 hover:text-red-500">
                Delete
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
}
