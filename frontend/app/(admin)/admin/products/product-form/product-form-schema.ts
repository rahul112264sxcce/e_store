import { z } from "zod";

export const CreateProductSchema = z.object({
  name: z.string().min(2, "Product name is required"),
  description: z.string().optional(),
  price: z
    .union([z.literal(""), z.number()])
    .refine((val) => val !== "" && val > 0, "Price amount required"),
  stock_quantity: z
    .union([z.literal(""), z.number()])
    .refine(
      (val) => val !== "" && Number.isInteger(val) && val >= 0,
      "Stock quantity is required"
    ),
  category_ids: z
    .array(z.string())
    .min(1, "Select at least one category"),
  is_active: z.boolean(),
  is_featured: z.boolean(),
});

export type ProductFormData = z.infer<typeof CreateProductSchema>;

export const EMPTY_FORM: ProductFormData = {
  name: "",
  description: "",
  price: "",
  stock_quantity: "",
  category_ids: [],
  is_active: true,
  is_featured: false,
};

export type ProductCreateFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export type ProductEditFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingProduct: Product | null;
};
