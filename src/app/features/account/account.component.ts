import { Component, inject, signal, computed } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { OrdersComponent } from './orders/orders.component';

@Component({
  selector: 'app-account',
  imports: [FormField, RouterLink, OrdersComponent],
  templateUrl: './account.component.html',
  styleUrl: './account.component.css'
})
export class AccountComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // переключалка между входом и регистацией
  readonly mode = signal<'login' | 'register'>('login');
  readonly message = signal('');
  readonly messageError = signal(false);

  readonly authModel = signal({ name: '', email: '', password: '' });
  readonly authForm = form(this.authModel, (path) => {
    required(path.email, { message: 'заполни это поле' });
    required(path.password, { message: 'пароль введи' });
  });

  // всё на computed, никаких геттеров-обёрток
  readonly user = computed(() => this.authService.currentUser());
  readonly isLoggedIn = computed(() => this.user() !== null);
  readonly isAdmin = computed(() => this.user()?.role === 'admin');

  toggleMode(): void {
    this.mode.set(this.mode() === 'login' ? 'register' : 'login');
    this.message.set('');
  }

  // после входа кидаем туда, откуда пришёл (например на checkout)
  goAfterAuth(): void {
    const returnUrl = this.route.snapshot.queryParams['returnUrl'];
    this.router.navigate(returnUrl ? [returnUrl] : ['/account']);
  }

  async onSubmit(): Promise<void> {
    const data = this.authModel();
    if (this.mode() === 'register' && !data.name.trim()) {
      this.message.set('имя укажи');
      this.messageError.set(true);
      return;
    }
    const result = this.mode() === 'login'
      ? await this.authService.login(data.email, data.password)
      : await this.authService.register(data.name, data.email, data.password);
    if (result === 'ok') {
      this.goAfterAuth();
    } else {
      this.message.set(result);
      this.messageError.set(true);
    }
  }

  logout(): void { this.authService.logout(); }
}