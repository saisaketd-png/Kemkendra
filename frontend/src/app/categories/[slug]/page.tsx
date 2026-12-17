import { Metadata } from "next";
import { Navbar } from "@/features/home/components/Navbar";
import { Footer } from "@/features/home/components/Footer";
import { CANONICAL_CATEGORIES, getCategoryCounts } from "@/features/categories/api/categoryApi";
import { getProducts } from "@/features/products/api/getProducts";
import { fetchOfferingsMapForProducts } from "@/lib/api";
import { ProductPage, ProductQueryParams } from "@/features/products/types/product";
import { ProductCatalogTable } from "@/features/products/components/ProductCatalogTable";
import { ProductFilters } from "@/features/products/components/ProductFilters";
import { ProductToolbar } from "@/features/products/components/ProductToolbar";
import { ProductPagination } from "@/features/products/components/ProductPagination";
import { getUniqueCategories, getUniqueCountries } from "@/features/products/utils/extractFilters";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight, Clock, Factory, Layers, ArrowLeft } from "lucide-react";

import { serializeJsonLd } from "@/shared/utils/security";

export const revalidate = 60;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://kemkendra.online";

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}): Promise<Metadata> {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const categoryMeta = CANONICAL_CATEGORIES.find(
    (c) => c.id === resolvedParams.slug.toLowerCase() || c.key.toLowerCase() === resolvedParams.slug.toLowerCase()
  );

  if (!categoryMeta) {
    return {
      title: "Chemical Categories | Chemical Suppliers | KemKendra",
      description: "Explore industrial and pharmaceutical chemical categories on KemKendra.",
      robots: { index: false, follow: true },
    };
  }

  let title = `${categoryMeta.name} Suppliers | B2B Sourcing | KemKendra`;
  let description = `Explore ${categoryMeta.name} from suppliers on KemKendra. Find product specifications, supplier offerings, and sourcing options for bulk requirements.`;

  switch (categoryMeta.id) {
    case "api":
      title = "Pharmaceutical API Suppliers | Bulk Chemical Sourcing | KemKendra";
      description = "Find pharmaceutical API suppliers on KemKendra. Explore verified offerings, review specifications, and request quotations for bulk API procurement.";
      break;
    case "intermediate":
      title = "Chemical Intermediates Suppliers | B2B Sourcing | KemKendra";
      description = "Source chemical intermediates from suppliers on KemKendra. Compare product specifications, explore available offerings, and submit a bulk RFQ.";
      break;
    case "solvent":
      title = "Industrial Solvent Suppliers | Bulk Chemical Marketplace | KemKendra";
      description = "Discover industrial solvent suppliers on KemKendra. Review specifications, packaging, and indicative pricing, then request a quotation.";
      break;
    case "specialty-chemical":
      title = "Specialty Chemical Suppliers | B2B Chemical Marketplace | KemKendra";
      description = "Explore specialty chemicals from suppliers on KemKendra. Find product specifications, supplier offerings, and sourcing options for bulk requirements.";
      break;
    case "excipient":
      title = "Pharmaceutical Excipient Suppliers | B2B Sourcing | KemKendra";
      description = "Source pharmaceutical excipients from verified suppliers on KemKendra. Review functional grades, specifications, and request bulk quotations.";
      break;
    default:
      break;
  }

  const filterKeys = ["search", "casNumber", "country", "verified", "purityMin", "purityMax", "moqMin", "moqMax", "inStock", "coa", "msds", "exportReady", "sort", "page"];
  const hasFilters = filterKeys.some((k) => !!resolvedSearchParams?.[k]);

  return {
    title,
    description,
    robots: {
      index: !hasFilters,
      follow: true,
    },
    alternates: {
      canonical: `${SITE_URL}/categories/${categoryMeta.id}`,
    },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/categories/${categoryMeta.id}`,
      siteName: "KemKendra",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function CategoryDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const categoryMeta = CANONICAL_CATEGORIES.find(
    (c) => c.id === resolvedParams.slug.toLowerCase() || c.key.toLowerCase() === resolvedParams.slug.toLowerCase()
  );

  if (!categoryMeta) {
    notFound();
  }

  // If Contract Manufacturing (Coming Soon)
  if (categoryMeta.isComingSoon) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8F9FA] font-sans text-slate-900 antialiased">
        <Navbar />
        <main className="flex-1 py-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-center">
            <nav className="flex items-center justify-center gap-2 text-xs font-semibold text-slate-500 mb-8">
              <Link href="/" className="hover:text-[#0052CC] transition-colors">Home</Link>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <Link href="/categories" className="hover:text-[#0052CC] transition-colors">Categories</Link>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-900 font-bold">{categoryMeta.name}</span>
            </nav>

            <div className="bg-white border border-slate-200/90 rounded-2xl p-10 sm:p-14 shadow-tactile-card space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-200/80 text-[#0052CC] flex items-center justify-center mx-auto shadow-2xs">
                <Factory className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                  <Clock className="w-3.5 h-3.5" /> Coming Soon
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#091E42] tracking-tight">
                  {categoryMeta.name}
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
                  Custom synthesis, formulation scaling, and verified CMO/CDMO manufacturing services will be introduced to KemKendra in a future phase.
                </p>
              </div>

              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/products"
                  className="px-6 py-2.5 bg-[#0052CC] hover:bg-[#0747A6] active:bg-[#003884] text-white text-xs font-bold rounded-lg shadow-2xs transition-colors cursor-pointer"
                >
                  Explore Active Chemical Catalog
                </Link>
                <Link
                  href="/categories"
                  className="px-6 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-900 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                >
                  View All Categories
                </Link>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Active Category Query
  const queryParams: ProductQueryParams = {
    page: typeof resolvedSearchParams.page === "string" ? parseInt(resolvedSearchParams.page, 10) : 0,
    size: typeof resolvedSearchParams.size === "string" ? parseInt(resolvedSearchParams.size, 10) : 20,
    search: typeof resolvedSearchParams.search === "string" ? resolvedSearchParams.search : undefined,
    category: categoryMeta.key,
    casNumber: typeof resolvedSearchParams.casNumber === "string" ? resolvedSearchParams.casNumber : undefined,
    country: typeof resolvedSearchParams.country === "string" ? resolvedSearchParams.country : undefined,
    verified: resolvedSearchParams.verified === "true",
    purityMin: typeof resolvedSearchParams.purityMin === "string" ? resolvedSearchParams.purityMin : undefined,
    purityMax: typeof resolvedSearchParams.purityMax === "string" ? resolvedSearchParams.purityMax : undefined,
    moqMin: typeof resolvedSearchParams.moqMin === "string" ? resolvedSearchParams.moqMin : undefined,
    moqMax: typeof resolvedSearchParams.moqMax === "string" ? resolvedSearchParams.moqMax : undefined,
    inStock: resolvedSearchParams.inStock === "true",
    coa: resolvedSearchParams.coa === "true",
    msds: resolvedSearchParams.msds === "true",
    exportReady: resolvedSearchParams.exportReady === "true",
    sort: typeof resolvedSearchParams.sort === "string" ? resolvedSearchParams.sort : undefined,
  };

  let productPage: ProductPage = {
    content: [],
    totalElements: 0,
    totalPages: 0,
    number: 0,
    size: queryParams.size || 20,
  };

  try {
    productPage = await getProducts(queryParams);
  } catch (err) {
    // Graceful fallback
  }

  const products = productPage.content || [];
  const totalElements = productPage.totalElements || 0;
  const initialOfferingsMap = await fetchOfferingsMapForProducts(products);
  const categories = getUniqueCategories(products);
  const countries = getUniqueCountries(products);

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${categoryMeta.name} Chemicals`,
    description: `Explore verified suppliers and commercial offerings for ${categoryMeta.name} chemicals on KemKendra.`,
    url: `${SITE_URL}/categories/${categoryMeta.id}`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: products.length,
      itemListElement: products.map((p, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: p.name,
        url: `${SITE_URL}/products/${p.productCode || p.id}`,
      })),
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Chemical Categories",
        item: `${SITE_URL}/categories`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: categoryMeta.name,
        item: `${SITE_URL}/categories/${categoryMeta.id}`,
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] font-sans text-slate-900 antialiased">
      {/* Schema.org Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(collectionJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />

      <Navbar />

      <main className="flex-1 py-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Link href="/" className="hover:text-[#0052CC] transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <Link href="/categories" className="hover:text-[#0052CC] transition-colors">Categories</Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-900 font-bold">{categoryMeta.name}</span>
          </nav>

          {/* Category Header */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-tactile-card space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-[#0052CC] bg-blue-50 border border-blue-200/80 px-2.5 py-0.5 rounded-full">
                Canonical Category
              </span>
              <span className="text-xs font-mono font-bold text-slate-500">
                {totalElements} {totalElements === 1 ? "Product" : "Products"} Registered
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#091E42] tracking-tight">
              {categoryMeta.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-3xl leading-relaxed">
              {categoryMeta.description} Compare commercial availability, batch purity, and lead times from verified manufacturers.
            </p>
          </div>

          {/* Category Sourcing Workspace */}
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Left Refine Results Rail */}
            <div className="w-full lg:w-3/12 max-w-sm shrink-0">
              <ProductFilters categories={categories} countries={countries} />
            </div>

            {/* Results Area */}
            <div className="w-full lg:w-9/12 flex-1 min-w-0">
              <ProductToolbar totalResults={totalElements} />

              {products.length === 0 ? (
                <div className="bg-white border border-slate-200/90 p-10 rounded-2xl text-center shadow-tactile-card space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 mx-auto">
                    <Layers className="w-6 h-6" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">
                    No Products Found in this Category
                  </h3>
                  <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                    No active master chemicals currently match your filter criteria in {categoryMeta.name}. Sourcing requests can be submitted through our custom RFQ desk.
                  </p>
                  <div className="pt-2">
                    <Link
                      href="/rfqs/new"
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#0052CC] hover:bg-[#0747A6] active:bg-[#003884] text-white text-xs font-bold rounded-lg shadow-2xs transition-colors cursor-pointer"
                    >
                      Request Sourcing Quote
                    </Link>
                  </div>
                </div>
              ) : (
                <section className="space-y-6">
                  <ProductCatalogTable
                    products={products}
                    initialOfferingsMap={initialOfferingsMap}
                  />
                  <ProductPagination
                    queryParams={queryParams}
                    totalElements={totalElements}
                    currentCount={products.length}
                  />
                </section>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
