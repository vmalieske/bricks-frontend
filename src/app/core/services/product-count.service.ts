import { inject, Injectable, signal } from '@angular/core';

import { BackendService } from './backend.service';

@Injectable({ providedIn: 'root' })
export class ProductCountService {
  #backend = inject(BackendService);

  #owned = signal<number | null>(null);
  #wishlist = signal<number | null>(null);

  ownedCount = this.#owned.asReadonly();
  wishlistCount = this.#wishlist.asReadonly();

  refresh() {
    this.#backend.getOwnedCount().subscribe({
      next: (res) => this.#owned.set(res.count),
    });
    this.#backend.getWishlistCount().subscribe({
      next: (res) => this.#wishlist.set(res.count),
    });
  }
}
