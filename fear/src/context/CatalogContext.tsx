import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  getCatalogProducts,
  products as bundledProducts,
  setCatalogProducts,
} from "../data/products";
import { supabase } from "../lib/supabase";
import type { Category, Product, Size } from "../types";

/* eslint-disable react-refresh/only-export-components */

interface DatabaseVariant {
  size: string;
  price_minor: number;
}

interface DatabaseProduct {
  slug: string;
  category_slug: string;
  name: string;
  colorway: string;
  description: string;
  front_image_path: string | null;
  back_image_path: string | null;
  product_variants: DatabaseVariant[] | null;
}

interface CatalogContextValue {
  products: Product[];
  loading: boolean;
  error: string;
}

const CatalogContext = createContext<CatalogContextValue>({
  products: getCatalogProducts(),
  loading: true,
  error: "",
});

const CATEGORY_NAMES: Record<string, Category> = {
  tees: "Tee",
  hoodies: "Hoodie",
  vests: "Vest",
};

function isSize(value: string): value is Size {
  return value === "S" || value === "M" || value === "L" || value === "XL";
}

function mapDatabaseProduct(row: DatabaseProduct): Product | null {
  const category = CATEGORY_NAMES[row.category_slug];
  const variants = (row.product_variants ?? []).filter(
    (variant): variant is DatabaseVariant & { size: Size } => isSize(variant.size),
  );
  if (!category || variants.length === 0) return null;

  const bundledProduct = bundledProducts.find((product) => product.id === row.slug);
  const storage = supabase?.storage.from("product-images");
  const frontImage = row.front_image_path
    ? storage?.getPublicUrl(row.front_image_path).data.publicUrl
    : bundledProduct?.frontImage;
  if (typeof frontImage !== "string" || frontImage.length === 0) return null;

  const backImage = row.back_image_path && storage
    ? storage.getPublicUrl(row.back_image_path).data.publicUrl
    : bundledProduct?.backImage ?? frontImage;

  return {
    id: row.slug,
    name: row.name,
    category,
    colorway: row.colorway,
    price: variants[0].price_minor / 100,
    description: row.description,
    frontImage,
    backImage,
    sizes: [...new Set(variants.map((variant) => variant.size))],
  };
}

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<Product[]>(getCatalogProducts());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const loadCatalog = async () => {
      if (!supabase) {
        setCatalog(bundledProducts);
        setCatalogProducts(bundledProducts);
        setError("Supabase is not configured. Showing the bundled catalog.");
        setLoading(false);
        return;
      }

      try {
        const { data, error: queryError } = await supabase
          .from("products")
          .select(
            "slug, category_slug, name, colorway, description, front_image_path, back_image_path, product_variants(size, price_minor)",
          )
          .eq("is_active", true)
          .order("created_at", { ascending: false });
        if (queryError) throw queryError;

        const databaseProducts = (data as DatabaseProduct[])
          .map(mapDatabaseProduct)
          .filter((product): product is Product => product !== null);
        if (active) {
          setCatalog(databaseProducts);
          setCatalogProducts(databaseProducts);
        }
      } catch (loadError) {
        if (active) {
          setCatalog(bundledProducts);
          setCatalogProducts(bundledProducts);
          setError(
            loadError instanceof Error
              ? `The live catalog could not be loaded: ${loadError.message}`
              : "The live catalog could not be loaded. Showing the bundled catalog.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadCatalog();
    return () => {
      active = false;
    };
  }, []);

  return (
    <CatalogContext.Provider value={{ products: catalog, loading, error }}>
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  return useContext(CatalogContext);
}
