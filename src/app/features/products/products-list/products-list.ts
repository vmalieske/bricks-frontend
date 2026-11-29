import {
  Component,
  inject,
  OnInit,
  signal,
  ChangeDetectionStrategy,
  computed,
} from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';

import { BackendService } from '../../../core/services/backend.service';
import { Product } from '../../../core/models/product.types';
import { ProductCard } from '../components/product-card/product-card';
import { NavigationHandlerService } from '../../../core/services/navigationHandler.service';
import { downloadBlob } from '../../../core/utils/download';
import { ProductCountService } from '../../../core/services/product-count.service';

@Component({
  selector: 'app-products-list',
  imports: [
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatProgressSpinnerModule,
    ProductCard,
    RouterModule,
  ],
  templateUrl: './products-list.html',
  styleUrl: './products-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class ProductsListComponent implements OnInit {
  #backend = inject(BackendService);
  #route = inject(ActivatedRoute);
  #navigate = inject(NavigationHandlerService);
  #snackBar = inject(MatSnackBar);
  #productCount = inject(ProductCountService);

  products = signal<Product[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  updatingPrices = signal(false);
  exportingPdf = signal(false);

  isWishlist = computed(() => this.#route.snapshot.data['status'] === 'wishlist');
  currentScope = computed<'owned' | 'wishlist'>(() => (this.isWishlist() ? 'wishlist' : 'owned'));

  navigateToNewProduct() {
    this.#navigate.toNewProduct();
  }

  navigateToEdit(id: string) {
    this.#navigate.toEdit(id);
  }

  navigateToDetail(id: string) {
    this.#navigate.toDetailPage(id);
  }

  deleteProduct(id: string) {
    this.#backend.deleteProduct(id).subscribe({
      next: () => {
        this.products.update((products) => products.filter((p) => p.id !== id));
        this.#productCount.refresh();
      },
    });
  }

  updateAllPrices() {
    this.updatingPrices.set(true);

    this.#backend.updateWishlistPrices().subscribe({
      next: (result) => {
        this.loadProducts();
        this.updatingPrices.set(false);
        console.log(`Updated: ${result.updated}, Skipped: ${result.skipped}`);
      },
      error: () => this.updatingPrices.set(false),
    });
  }

  loadProducts() {
    const status = this.#route.snapshot.data['status'];
    const call =
      status === 'owned' ? this.#backend.getOwnedProducts() : this.#backend.getWishlistProducts();

    call.subscribe({
      next: (products) => {
        this.products.set(products);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Products could not be loaded!');
        this.loading.set(false);
      },
    });
  }

  exportCsv(scope: 'all' | 'owned' | 'wishlist') {
    this.#backend.exportCsv(scope).subscribe({
      next: (blob) => downloadBlob(blob, `bricks-${scope}.csv`),
      error: (error) => console.error('CSV export failed', error),
    });
  }

  onCsvSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.#backend.importCsv(file).subscribe({
      next: (result) => {
        this.loadProducts();
        this.#productCount.refresh();
        this.#snackBar.open(
          `${result.imported} imported, ${result.skipped} skipped, ${result.failed} failed`,
          'OK',
          { duration: 5000 },
        );
        input.value = '';
      },
      error: () => {
        this.#snackBar.open('Import failed', 'OK', { duration: 5000 });
        input.value = '';
      },
    });
  }

  exportPdf() {
    const scope = this.currentScope();
    this.exportingPdf.set(true);

    this.#backend.exportPdf(scope).subscribe({
      next: (blob) => {
        downloadBlob(blob, `bricks-${scope}.pdf`);
        this.exportingPdf.set(false);
      },
      error: () => {
        this.exportingPdf.set(false);
        this.#snackBar.open('PDF export failed', 'OK', { duration: 5000 });
      },
    });
  }

  ngOnInit() {
    this.loadProducts();
  }
}
