import { Component, inject, signal, computed } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../core/product.service';
import { CartService } from '../../core/cart.service';
import { AuthService } from '../../core/auth.service';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-catalog',
  imports: [FormField, RouterLink],
  templateUrl: './catalog.component.html',
  styleUrl: './catalog.component.css'
})
export class CatalogComponent {
  private productService = inject(ProductService);
  private cartService = inject(CartService);
  private authService = inject(AuthService);

  readonly addedMessage = signal('');
  readonly cartCount = this.cartService.totalCount;
  readonly currentUser = this.authService.currentUser;

  readonly searchModel = signal({ query: '' });
  readonly searchForm = form(this.searchModel);

  private res = this.productService.productsResource;
  readonly isLoading = this.res.isLoading;
  readonly error = this.res.error;

  // фильтруем по названию, регистр не важен
  readonly filteredProducts = computed(() => {
    if (!this.res.hasValue()) return [];
    const list = this.res.value() ?? [];
    const query = this.searchModel().query.toLowerCase().trim();
    if (!query) return list;
    return list.filter(p => p.title.toLowerCase().includes(query));
  });

  private msgTimer?: ReturnType<typeof setTimeout>;

  addToCart(product: Product): void {
    this.cartService.addToCart(product);
    this.addedMessage.set(product.title + ' - добавлен в корзину');
    clearTimeout(this.msgTimer);
    this.msgTimer = setTimeout(() => this.addedMessage.set(''), 2000);
  }
}