import { Component, inject, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { ProductCountService } from './core/services/product-count.service';
import { Header } from './shared/components/header/header';

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, Header],
})
export class App {
  title = 'Bricks';

  #productCount = inject(ProductCountService);

  ngOnInit() {
    this.#productCount.refresh();
  }
}
