import { Component, inject, computed } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { AuthService } from '../../../core/auth.service';
import { CartItem } from '../../../models/cart-item.model';

export interface Order {
  id: number;
  userId: number;
  userName: string;
  userEmail: string;
  items: CartItem[];
  totalPrice: number;
  address: string;
  phone: string;
  date: string;
  status: 'new' | 'in_progress' | 'completed';
}

@Component({
  selector: 'app-orders',
  imports: [DatePipe],
  template: `
    <div class="orders-container">
      <h2>История заказов</h2>
      @if (isLoading()) { <p>Загрузка...</p> }
      @if (!isLoading() && orders().length === 0) {
        <p class="empty">У вас пока нет заказов</p>
      }
      @if (!isLoading() && orders().length > 0) {
        @for (order of orders(); track order.id) {
          <div class="order-card">
            <div class="order-header">
              <span class="order-id">Заказ #{{ order.id }}</span>
              <span class="order-date">{{ order.date | date:'dd.MM.yyyy HH:mm' }}</span>
            </div>
            <div class="order-items">
              @for (item of order.items; track item.product.id) {
                <div class="order-item">
                  <span>{{ item.product.title }}</span>
                  <span>{{ item.quantity }} шт. × {{ item.product.price }} руб.</span>
                </div>
              }
            </div>
            <div class="order-footer">
              <span class="order-total">Итого: {{ order.totalPrice }} руб.</span>
              <span class="order-address">Адрес: {{ order.address }}</span>
            </div>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .orders-container { margin-top: 30px; }
    .orders-container h2 { color: #00d4ff; margin-bottom: 20px; }
    .order-card { background: #1a1a1a; border: 2px solid #00d4ff; border-radius: 8px; padding: 20px; margin-bottom: 15px; }
    .order-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 1px solid #333; flex-wrap: wrap; gap: 10px; }
    .order-id { color: #00d4ff; font-weight: bold; }
    .order-date { color: #666; font-size: 0.9rem; flex: 1; text-align: center; }
    .order-item { display: flex; justify-content: space-between; padding: 8px 0; color: #b0b0b0; }
    .order-footer { display: flex; justify-content: space-between; margin-top: 15px; padding-top: 15px; border-top: 1px solid #333; flex-wrap: wrap; gap: 10px; }
    .order-total { color: #00d4ff; font-weight: bold; font-size: 1.1rem; }
    .order-address { color: #666; font-size: 0.9rem; }
    .empty { color: #666; text-align: center; padding: 40px 0; }
  `]
})
export class OrdersComponent {
  private authService = inject(AuthService);

  private res = httpResource<Order[]>(() => {
    const user = this.authService.currentUser();
    return user ? '/api/orders?userId=' + user.id : undefined;
  });

  readonly isLoading = this.res.isLoading;
  readonly orders = computed(() => this.res.hasValue() ? this.res.value() ?? [] : []);
}