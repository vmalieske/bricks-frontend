import { inject, Injectable } from '@angular/core';

import { ApiService } from './api.service';
import { ImportResult, ProductImage, ScrapeResult, type Product } from '../models/product.types';

@Injectable({ providedIn: 'root' })
export class BackendService {
  private api = inject(ApiService);

  getAllProducts() {
    return this.api.get<Product[]>('/products');
  }

  getOwnedProducts() {
    return this.api.get<Product[]>('/products/owned');
  }

  getWishlistProducts() {
    return this.api.get<Product[]>('/products/wishlist');
  }

  getProductById(id: string) {
    return this.api.get<Product>(`/products/${id}`);
  }

  createProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) {
    return this.api.post<Product>('/products', product);
  }

  updateProduct(id: string, product: Partial<Omit<Product, 'id' | 'createdAt' | 'updatedAt'>>) {
    return this.api.put<Product>(`/products/${id}`, product);
  }

  deleteProduct(id: string) {
    return this.api.delete<{ message: string; id: string }>(`/products/${id}`);
  }

  scrapeProduct(url: string) {
    return this.api.post<ScrapeResult>('/scrape/product', { url });
  }

  uploadImages(files: File[]) {
    const formData = new FormData();
    files.forEach((file) => formData.append('images', file));
    return this.api.post<{ images: ProductImage[] }>('/uploads/images', formData);
  }

  deleteImage(url: string) {
    return this.api.delete<{ message: string }>('/uploads/images', { url });
  }

  updateWishlistPrices() {
    return this.api.post<{ updated: number; skipped: number }>(
      '/products/wishlist/update-prices',
      {},
    );
  }

  updateProductPrice(id: string) {
    return this.api.post<Product>(`/products/${id}/update-price`, {});
  }

  exportCsv(scope: 'all' | 'owned' | 'wishlist') {
    const path = scope === 'all' ? '/export/csv' : `/export/csv/${scope}`;
    return this.api.download(path);
  }

  importCsv(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.api.post<ImportResult>('/import/csv', formData);
  }

  getOwnedCount() {
    return this.api.get<{ count: number }>('/products/owned/count');
  }

  getWishlistCount() {
    return this.api.get<{ count: number }>('/products/wishlist/count');
  }

  exportPdf(scope: 'owned' | 'wishlist') {
    return this.api.download(`/export/pdf/${scope}`);
  }
}
