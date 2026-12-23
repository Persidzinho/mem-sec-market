import { Component, inject, signal, computed } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CartService } from '../../core/cart.service';
import { AuthService } from '../../core/auth.service';
import { CartItem } from '../../models/cart-item.model';

@Component({
  selector: 'app-checkout',
  imports: [FormField, RouterLink],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css'
})
export class CheckoutComponent {
  private cartService = inject(CartService);
  private authService = inject(AuthService);
  private http = inject(HttpClient);

  // юзера берём прямо из сервиса, копия через ngOnInit не нужна
  readonly user = this.authService.currentUser;

  readonly message = signal('');
  readonly messageError = signal(false);
  readonly orderSuccess = signal(false);

  readonly checkoutModel = signal({ address: '', phone: '' });
  readonly checkoutForm = form(this.checkoutModel, (path) => {
    required(path.address, { message: 'укажи адрес' });
    required(path.phone, { message: 'укажи телефон' });
  });

  readonly items = computed<CartItem[]>(() => this.cartService.items());
  readonly totalPrice = this.cartService.totalPrice;

  // отправляем заказ в бд и чистим корзину
  onSubmit(): void {
    const data = this.checkoutModel();
    if (!data.address.trim() || !data.phone.trim()) {
      this.message.set('заполни все поля');
      this.messageError.set(true);
      return;
    }
    const order = {
      userId: this.user()?.id,
      userName: this.user()?.name,
      userEmail: this.user()?.email,
      items: this.items(),
      totalPrice: this.totalPrice(),
      address: data.address,
      phone: data.phone,
      date: new Date().toISOString(),
      status: 'new'
    };
    this.http.post('/api/orders', order).subscribe({
      next: () => { this.cartService.clear(); this.orderSuccess.set(true); },
      error: () => { this.message.set('не удалось оформить заказ'); this.messageError.set(true); }
    });
  }
}