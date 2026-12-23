import { Service, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

export interface User {
  id: number;
  email: string;
  password: string;
  role: 'admin' | 'user';
  name: string;
}

@Service()
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  readonly currentUser = signal<User | null>(null);

  constructor() {
    // при старте тянем юзера из локалстораджа, чтобы не выкидывало после f5
    const saved = localStorage.getItem('currentUser');
    if (saved) {
      this.currentUser.set(JSON.parse(saved));
    }
  }

  login(email: string, password: string): Promise<string> {
    return new Promise((resolve) => {
      this.http.get<User[]>(`/api/users?email=${encodeURIComponent(email)}`).subscribe({
        next: (users) => {
          if (users.length === 0) {
            resolve('аккаунт не найден');
            return;
          }
          const user = users[0];
          // пароль сверяем на клиенте — джейсон-сервер не шарит в авторизации
          if (user.password !== password) {
            resolve('неверный пароль');
            return;
          }
          this.currentUser.set(user);
          localStorage.setItem('currentUser', JSON.stringify(user));
          resolve('ok');
        },
        error: () => resolve('сервер не отвечает')
      });
    });
  }

  register(name: string, email: string, password: string): Promise<string> {
    return new Promise((resolve) => {
      this.http.get<User[]>(`/api/users?email=${encodeURIComponent(email)}`).subscribe({
        next: (existing) => {
          if (existing.length > 0) {
            resolve('такой email уже занят');
            return;
          }
          const newUser = { name, email, password, role: 'user' as const };
          this.http.post<User>('/api/users', newUser).subscribe({
            next: (user) => {
              this.currentUser.set(user);
              localStorage.setItem('currentUser', JSON.stringify(user));
              resolve('ok');
            },
            error: () => resolve('не удалось сохранить')
          });
        },
        error: () => resolve('сервер не отвечает')
      });
    });
  }

  logout(): void {
    this.currentUser.set(null);
    localStorage.removeItem('currentUser');
    this.router.navigate(['/catalog']);
  }

  isLoggedIn(): boolean {
    return this.currentUser() !== null;
  }
}