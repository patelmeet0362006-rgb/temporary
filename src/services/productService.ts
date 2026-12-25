import { apiClient, assertBackendConfigured } from './api';
import type { PaginatedResponse } from '../types/api';
import type {
  Category,
  CreateProductPayload,
  Product,
  UpdateProductPayload,
} from '../types/product';

export interface ProductQueryParams {
  search?: string;
  categoryId?: string;
  stockStatus?: string;
  page?: number;
  pageSize?: number;
}

/**
 * Product & category service wired for the Python FastAPI + PostgreSQL backend.
 * Throws ApiError('not_configured') when VITE_API_BASE_URL is unset —
 * never fakes CRUD persistence or returns hardcoded sample records.
 */
export async function fetchCategories(): Promise<Category[]> {
  assertBackendConfigured('Loading categories');
  const { data } = await apiClient.get<Category[]>('/api/categories');
  return data;
}

export async function fetchProducts(
  params?: ProductQueryParams
): Promise<PaginatedResponse<Product>> {
  assertBackendConfigured('Loading products');
  const { data } = await apiClient.get<PaginatedResponse<Product> | Product[]>('/api/products', {
    params,
  });
  if (Array.isArray(data)) {
    return {
      items: data,
      total: data.length,
      page: 1,
      pageSize: data.length || 50,
    };
  }
  return data;
}

export async function createProduct(payload: CreateProductPayload): Promise<Product> {
  assertBackendConfigured('Creating a product');
  const { data } = await apiClient.post<Product>('/api/products', payload);
  return data;
}

export async function updateProduct(
  id: string,
  payload: UpdateProductPayload
): Promise<Product> {
  assertBackendConfigured('Updating a product');
  const { data } = await apiClient.put<Product>(`/api/products/${id}`, payload);
  return data;
}

export async function deleteProduct(id: string): Promise<void> {
  assertBackendConfigured('Deleting a product');
  await apiClient.delete(`/api/products/${id}`);
}
