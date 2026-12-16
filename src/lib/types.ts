// Printify API v1 shapes (subset we actually use)

export interface PrintifyImage {
  src: string;
  variant_ids: number[];
  position: string;
  is_default: boolean;
}

export interface PrintifyVariantOption {
  id: number;
  title: string;
  options: number[];
  placeholders?: unknown[];
}

export interface PrintifyVariant {
  id: number;
  price: number; // cents
  is_enabled: boolean;
  is_default: boolean;
  is_available: boolean;
  title: string; // e.g. "Black / M"
  sku?: string;
  grams?: number;
}

export interface PrintifyOption {
  name: string; // e.g. "Colors", "Sizes"
  type: string;
  values: { id: number; title: string; colors?: string[] }[];
}

export interface PrintifyProduct {
  id: string;
  title: string;
  description: string;
  tags: string[];
  options: PrintifyOption[];
  variants: PrintifyVariant[];
  images: PrintifyImage[];
  created_at: string;
  updated_at: string;
  visible: boolean;
  is_locked: boolean;
  external?: { id?: string; handle?: string } | null;
  blueprint_id: number;
  print_provider_id: number;
}

export interface PrintifyProductsResponse {
  current_page: number;
  data: PrintifyProduct[];
  last_page: number;
  total: number;
}

// Our own simplified shape used across the UI
export interface StoreProduct {
  id: string;
  handle: string;
  title: string;
  tags: string[];
  description: string;
  image: string;
  images: string[];
  minPrice: number; // cents
  maxPrice: number; // cents
  variants: StoreVariant[];
  options: PrintifyOption[];
}

export interface StoreVariant {
  id: number;
  title: string;
  price: number; // cents
  available: boolean;
  optionIds: number[]; // links back to PrintifyOption values
}

export interface CartLine {
  productId: string;
  variantId: number;
  title: string;
  variantTitle: string;
  price: number; // cents, at time of add
  image: string;
  quantity: number;
}
