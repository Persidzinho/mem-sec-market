import { Service } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { Product } from '../models/product.model';

@Service()
export class ProductService {
  // httpResource сам тащит загрузку и ошибку — руками подписываться не надо
  readonly productsResource = httpResource<Product[]>(() => '/api/products');
}