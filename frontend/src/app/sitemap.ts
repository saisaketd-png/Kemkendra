import { MetadataRoute } from "next";
import { getProducts } from "@/features/products/api/getProducts";
import { getSuppliers } from "@/features/suppliers/api";
import { CANONICAL_CATEGORIES } from "@/features/categories/api/categoryApi";
import { RESOURCE_ARTICLES } from "@/features/resources/data/resourceArticles";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://kemkendra.online";

/** Paginates backend collection endpoints (which cap page size at 100) for full sitemap coverage. */
async function fetchAllSitemapItems<T>(
  fetchPage: (page: number, size: number) => Promise<{ content?: T[]; totalPages?: number } | null | undefined>,
  pageSize = 100,
  maxPages = 50
): Promise<T[]> {
  const items: T[] = [];
  for (let page = 0; page < maxPages; page++) {
    const res = await fetchPage(page, pageSize);
    const content = res?.content || [];
    if (content.length === 0) break;
    items.push(...content);
    const totalPages = res?.totalPages ?? 1;
    if (page + 1 >= totalPages) break;
  }
  return items;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/products`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/chemicals`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/search`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/categories`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/suppliers`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/resources`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/sourcing`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/industries`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/terms`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/privacy`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/llms.txt`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/llms-full.txt`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.5,
    },
  ];

  // Category taxonomy routes
  const categoryRoutes: MetadataRoute.Sitemap = CANONICAL_CATEGORIES.map((category) => ({
    url: `${BASE_URL}/categories/${category.id}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  // Resource guide routes
  const resourceRoutes: MetadataRoute.Sitemap = RESOURCE_ARTICLES.map((article) => ({
    url: `${BASE_URL}/resources/${article.slug}`,
    lastModified: new Date(article.publishedDate),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  // Dynamic products and chemicals (paginated because backend caps page size at 100)
  let productRoutes: MetadataRoute.Sitemap = [];
  try {
    const allProducts = await fetchAllSitemapItems((page, size) =>
      getProducts({ page, size })
    );
    productRoutes = allProducts.map((product) => ({
      url: `${BASE_URL}/products/${product.productCode || product.id}`,
      lastModified: product.updatedAt ? new Date(product.updatedAt) : new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("Could not fetch product catalog for sitemap generation:", error);
    }
  }

  // Dynamic suppliers (active and verified, paginated)
  let supplierRoutes: MetadataRoute.Sitemap = [];
  try {
    const allSuppliers = await fetchAllSitemapItems((page, size) =>
      getSuppliers({ page, size, verified: true })
    );
    supplierRoutes = allSuppliers.map((supplier) => ({
      url: `${BASE_URL}/suppliers/${supplier.id}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("Could not fetch supplier directory for sitemap generation:", error);
    }
  }

  return [
    ...staticRoutes,
    ...categoryRoutes,
    ...resourceRoutes,
    ...productRoutes,
    ...supplierRoutes,
  ];
}
