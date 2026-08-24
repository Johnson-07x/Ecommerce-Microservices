export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
}

export interface ProductRequest {
  name: string;
  description: string;
  price: number;
}

export interface InventoryItem {
  id?: number;
  skuCode: string;
  quantity: number;
  inStock: boolean;
}

export interface InventoryRequest {
  skuCode: string;
  quantity: number;
}

export interface OrderLineItemsDto {
  id?: number;
  skuCode: string;
  price: number;
  quantity: number;
}

export interface OrderRequest {
  orderLineItemsDtoList: OrderLineItemsDto[];
}

export interface Order {
  id: number;
  orderNumber: string;
  orderLineItemsList: OrderLineItemsDto[];
}
