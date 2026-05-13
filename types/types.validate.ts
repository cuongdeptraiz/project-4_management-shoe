import z from "zod";
import { addressSchema, categoryFormSchema, productFormSchema, variantFormSchema } from "./schema";

export type ProductFormValues = z.infer<typeof productFormSchema>;
export type VariantFormInput = z.input<typeof variantFormSchema>;
export type VariantFormValues = z.output<typeof variantFormSchema>;
export type CategoryFormValues = z.infer<typeof categoryFormSchema>;
export type AddressFormData = z.infer<typeof addressSchema>;