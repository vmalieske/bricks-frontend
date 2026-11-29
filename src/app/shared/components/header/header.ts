import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';

import { NAVIGATION } from '../../../core/constants/routes';
import { NavigationHandlerService } from '../../../core/services/navigationHandler.service';
import { ProductCountService } from '../../../core/services/product-count.service';

@Component({
  selector: 'app-header',
  imports: [
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
  ],
  templateUrl: './header.html',
  styleUrl: './header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class Header {
  #navigate = inject(NavigationHandlerService);
  #productCount = inject(ProductCountService);

  navItems = [
    {
      label: 'Sets',
      route: NAVIGATION.products(),
      icon: 'dashboard_customize',
      count: this.#productCount.ownedCount,
    },
    {
      label: 'Wunschliste',
      route: NAVIGATION.wishlist(),
      icon: 'favorite',
      count: this.#productCount.wishlistCount,
    },
  ];

  navigateToHome() {
    this.#navigate.toProducts();
  }
}
