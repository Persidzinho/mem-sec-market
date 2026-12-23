import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { form, FormField, required, min } from '@angular/forms/signals';
import { DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../core/auth.service';
import { CartItem } from '../../models/cart-item.model';
import { ExportService } from '../../core/export.service';

export interface Product {
  id: number;
  title: string;
  price: number;
  category: 'digital' | 'service';
  description: string;
}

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

export interface User {
  id: number;
  email: string;
  name: string;
  role: 'admin' | 'user';
}

@Component({
  selector: 'app-admin',
  imports: [FormField, RouterLink, DatePipe],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css'
})
export class AdminComponent implements OnInit {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private router = inject(Router);
  private exportService = inject(ExportService);

  private productsRes = httpResource<Product[]>(() => '/api/products');
  private ordersRes = httpResource<Order[]>(() => '/api/orders');
  private usersRes = httpResource<User[]>(() => '/api/users');

  readonly products = computed(() => this.productsRes.hasValue() ? this.productsRes.value() ?? [] : []);
  readonly orders = computed(() => this.ordersRes.hasValue() ? this.ordersRes.value() ?? [] : []);
  readonly users = computed(() => this.usersRes.hasValue() ? this.usersRes.value() ?? [] : []);
  readonly isLoading = this.productsRes.isLoading;

  readonly totalRevenue = computed(() => this.orders().reduce((sum, o) => sum + o.totalPrice, 0));
  readonly totalOrders = computed(() => this.orders().length);
  readonly totalUsers = computed(() => this.users().length);

  readonly showProductForm = signal(false);
  readonly editingProduct = signal<Product | null>(null);

  readonly productModel = signal({ title: '', price: 0, category: 'digital' as 'digital' | 'service', description: '' });
  readonly productForm = form(this.productModel, (path) => {
    required(path.title, { message: 'название укажи' });
    min(path.price, 1, { message: 'цена должна быть больше нуля' });
    required(path.description, { message: 'описание добавь' });
  });

  ngOnInit(): void {
    if (!this.authService.isLoggedIn() || this.authService.currentUser()?.role !== 'admin') {
      this.router.navigate(['/catalog']);
    }
  }

  reload(): void {
    this.productsRes.reload();
    this.ordersRes.reload();
    this.usersRes.reload();
  }

  openAddProduct(): void {
    this.editingProduct.set(null);
    this.productModel.set({ title: '', price: 0, category: 'digital', description: '' });
    this.showProductForm.set(true);
  }

  openEditProduct(product: Product): void {
    this.editingProduct.set(product);
    this.productModel.set({
      title: product.title,
      price: product.price,
      category: product.category,
      description: product.description
    });
    this.showProductForm.set(true);
  }

  saveProduct(): void {
    const data = this.productModel();
    if (this.editingProduct()) {
      this.http.put('/api/products/' + this.editingProduct()?.id, data).subscribe({
        next: () => { this.showProductForm.set(false); this.reload(); }
      });
    } else {
      this.http.post('/api/products', data).subscribe({
        next: () => { this.showProductForm.set(false); this.reload(); }
      });
    }
  }

  deleteProduct(id: number): void {
    if (confirm('Удалить товар?')) {
      this.http.delete('/api/products/' + id).subscribe({ next: () => this.reload() });
    }
  }

  onStatusChange(orderId: number, event: Event): void {
    const value = (event.target as HTMLSelectElement).value as Order['status'];
    this.http.patch('/api/orders/' + orderId, { status: value }).subscribe({ next: () => this.reload() });
  }

  exportOrders(): void {
    this.exportService.downloadJson(this.orders(), 'orders.json');
  }

  logout(): void { this.authService.logout(); }
}