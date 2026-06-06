export type Product = {
  id: string;
  user_id: string;
  name: string;
  category: string | null;
  created_at: string;
};

export type Calculation = {
  id: string;
  user_id: string;
  product_id: string | null;
  cost_price: number;
  selling_price: number;
  fees: number;
  ad_cost: number;
  profit: number;
  margin: number;
  created_at: string;
  products?: Pick<Product, 'id' | 'name'> | null;
};

export type User = {
  id: string;
  email: string;
};
