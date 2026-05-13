import { useQuery } from "@tanstack/react-query";
import { productService } from "@/services";

export function useProducts(params?: {
  page?: number;
  limit?: number;
  categoryId?: string;
  search?: string;
}) {
  return useQuery({
    queryKey: ["products", params],
    queryFn: () => productService.getProducts(params),
  });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: ["product", id],
    queryFn: () => productService.getProduct(id),
    enabled: !!id,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: () => productService.getCategories(),
  });
}

export function useCategory(id: string) {
  return useQuery({
    queryKey: ["category", id],
    queryFn: () => productService.getCategory(id),
    enabled: !!id,
  });
}
