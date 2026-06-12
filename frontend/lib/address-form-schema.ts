import { z } from "zod"

export const addressFormSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(1, "Full name is required")
    .max(150, "Full name must be 150 characters or less"),
  phone_number: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Phone number must be 10 digits"),
  address_line1: z
    .string()
    .trim()
    .min(1, "Address line 1 is required")
    .max(255, "Address is too long"),
  address_line2: z
    .string()
    .trim()
    .max(255, "Address line 2 is too long"),
  city: z
    .string()
    .trim()
    .min(1, "City is required")
    .max(100, "City must be 100 characters or less"),
  state: z
    .string()
    .trim()
    .min(1, "State is required")
    .max(100, "State must be 100 characters or less"),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Pincode must be 6 digits"),
})

export type AddressFormData = z.infer<typeof addressFormSchema>

export const emptyAddressForm: AddressFormData = {
  full_name: "",
  phone_number: "",
  address_line1: "",
  address_line2: "",
  city: "",
  state: "",
  pincode: "",
}
