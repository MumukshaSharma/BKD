import type seed from "../seed.json";
export type Product = (typeof seed.products)[number];
export type Category = (typeof seed.categories)[number];
export type Cart = Record<number, number>;
export type Order = {
  id: string;
  customer_name: string;
  customer_phone: string;
  items: (Product & { quantity: number })[];
  total: number;
  order_status: string;
};
export type Data = {
  products: Product[];
  categories: Category[];
  orders: Order[];
  admin: boolean;
};
export function discount(p: Product) {
  return Math.round(100 * (1 - p.selling_price / p.mrp));
}
export async function api(body?: object) {
  let r = await fetch(
    "/api/store",
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : { cache: "no-store" },
  );
  let data = await r.json();
  if (!r.ok) throw Error(data.error);
  return data;
}
