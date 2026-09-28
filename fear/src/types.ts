export type Category = "Tee" | "Hoodie" | "Vest";

export type Size = "S" | "M" | "L" | "XL";

export interface Product {
  id: string;
  name: string;
  category: Category;
  colorway: string;
  price: number;
  description: string;
  frontImage: string;
  backImage: string;
  sizes: Size[];
}

export interface CartLine {
  productId: string;
  size: Size;
  quantity: number;
}
