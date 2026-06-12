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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import CategoryImageCell from "./category-image-cell";

type CategoryTableRowProps = {
  category: Category;
  index: number;
  currentPage: number;
  rowsPerPage: number;
  onPreviewImage: (imageUrl: string, name: string) => void;
  onDelete: (category: Category) => void;
  onEdit?: (category: Category) => void;
  onViewSubcategories?: (category: Category) => void;
};

export default function CategoryTableRow({
  category,
  index,
  currentPage,
  rowsPerPage,
  onPreviewImage,
  onDelete,
  onEdit,
  onViewSubcategories,
}: CategoryTableRowProps) {
  const isTopLevel = category.parent_id == null;
  const childrenCount = category.children_count ?? 0;

  return (
    <TableRow className="hover:bg-muted/50 p-0">
      <TableCell>{(currentPage - 1) * rowsPerPage + index + 1}</TableCell>
      <TableCell>
        <CategoryImageCell
          name={category.name}
          imageUrl={category.image_url}
          onPreview={onPreviewImage}
        />
      </TableCell>
      <TableCell>{category.name}</TableCell>
      <TableCell>
        <Badge variant={isTopLevel ? "default" : "secondary"}>
          {isTopLevel ? "Category" : "Subcategory"}
        </Badge>
      </TableCell>
      <TableCell>{category.parent_name || "—"}</TableCell>
      <TableCell>
        {isTopLevel ? (
          onViewSubcategories && childrenCount > 0 ? (
            <Button
              type="button"
              variant="link"
              className="h-auto p-0"
              onClick={() => onViewSubcategories(category)}
            >
              {childrenCount}
            </Button>
          ) : (
            childrenCount
          )
        ) : (
          "—"
        )}
      </TableCell>
      <TableCell>
        {category.description ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="block max-w-[200px] cursor-default truncate">
                {category.description}
              </span>
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-sm whitespace-pre-wrap">
              {category.description}
            </TooltipContent>
          </Tooltip>
        ) : (
          "—"
        )}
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
              <DropdownMenuItem onClick={() => onEdit?.(category)} className="focus:text-green-500 hover:text-green-500">
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => onDelete(category)}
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
