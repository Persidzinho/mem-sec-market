import { Service, signal, computed } from '@angular/core';
import { Product } from '../models/product.model';
import { CartItem } from '../models/cart-item.model';

@Service()
export class CartService {
  private _items = signal<CartItem[]>([]);

  // наружу отдаём только для чтения — компонент сам перерисует при изменениях
  readonly items = this._items.asReadonly();

  readonly totalCount = computed(() =>
    this._items().reduce((sum, item) => sum + item.quantity, 0)
  );

  readonly totalPrice = computed(() =>
    this._items().reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  );

  addToCart(product: Product): void {
    const current = this._items();
    const existing = current.find(item => item.product.id === product.id);
    // товар уже в корзине — плюсуем количество, иначе новой строкой
    if (existing) {
      this._items.set(current.map(item =>
        item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      this._items.set([...current, { product, quantity: 1 }]);
    }
  }

  removeFromCart(productId: number): void {
    this._items.set(this._items().filter(item => item.product.id !== productId));
  }

  clear(): void { this._items.set([]); }
}