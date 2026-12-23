import { Routes, CanActivateFn, Router, RouterStateSnapshot, ActivatedRouteSnapshot } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './core/auth.service';
import { CatalogComponent } from './features/catalog/catalog.component';
import { CartComponent } from './features/cart/cart.component';
import { AccountComponent } from './features/account/account.component';
import { CheckoutComponent } from './features/checkout/checkout.component';
import { AdminComponent } from './features/admin/admin.component';

// пускаем только залогиненных; куда вернуть после входа — берём из state.url, а не router.url
export const authGuard: CanActivateFn = (_route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isLoggedIn()) {
    return router.createUrlTree(['/account'], { queryParams: { returnUrl: state.url } });
  }
  return true;
};

// сюда вход только админу
export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isLoggedIn()) {
    return router.createUrlTree(['/account'], { queryParams: { returnUrl: '/admin' } });
  }
  if (auth.currentUser()?.role !== 'admin') {
    return router.createUrlTree(['/catalog']);
  }
  return true;
};

export const routes: Routes = [
  { path: '', redirectTo: 'catalog', pathMatch: 'full' },
  { path: 'catalog', component: CatalogComponent },
  { path: 'cart', component: CartComponent },
  { path: 'account', component: AccountComponent },
  { path: 'checkout', component: CheckoutComponent, canActivate: [authGuard] },
  { path: 'admin', component: AdminComponent, canActivate: [adminGuard] },
  { path: '**', redirectTo: 'catalog' }
];