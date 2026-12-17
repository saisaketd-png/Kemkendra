import { resolveApiUrl } from "./apiUrl";

export { resolveApiUrl, getApiBaseUrl, resolveClientImageUrl } from "./apiUrl";

export async function fetchProductDetail(idOrCode: string) {
  const masterRes = await fetch(resolveApiUrl(`/api/v1/public/master-products/${encodeURIComponent(idOrCode)}`), {
    next: { revalidate: 60 },
  });

  if (masterRes.ok) {
    const mp = await masterRes.json();
    let primaryImageUrl: string | null = mp.primaryImageUrl || null;
    let images: any[] = [];

    try {
      const imgRes = await fetch(resolveApiUrl(`/api/v1/master-products/${mp.id}/images`), {
        next: { revalidate: 60 },
      });
      if (imgRes.ok) {
        images = await imgRes.json();
        const primary = images.find((i: any) => i.isPrimary) || images[0];
        if (primary && primary.imageUrl) {
          primaryImageUrl = primary.imageUrl;
        }
      }
    } catch {
      // Graceful fallback if images cannot be loaded
    }

    return {
      id: mp.id,
      productCode: mp.masterProductCode,
      name: mp.name,
      casNumber: mp.casNumber,
      molecularFormula: mp.molecularFormula,
      category: mp.category,
      description: mp.description,
      status: mp.status,
      offeringCount: mp.offeringCount || 0,
      primaryImageUrl,
      images,
      stock: mp.offeringCount > 0 ? 100 : 0,
      price: 0,
      sellerName: "Master Catalog",
      availabilityStatus: "AVAILABLE",
    };
  }

  // Fallback for legacy ID lookups
  try {
    const res = await fetch(resolveApiUrl(`/api/v1/products/${encodeURIComponent(idOrCode)}/detail`), {
      cache: "no-store",
    });

    if (res.ok) {
      return res.json();
    }
  } catch {
    // Network or lookup error
  }

  throw new Error("Failed to fetch product");
}

export async function fetchProductSuppliers(idOrCode: string) {
  try {
    const offeringsRes = await fetch(resolveApiUrl(`/api/v1/public/master-products/${encodeURIComponent(idOrCode)}/offerings`), {
      next: { revalidate: 60 },
    });

    if (offeringsRes.ok) {
      const offerings = await offeringsRes.json();
      if (!Array.isArray(offerings)) return [];
      return offerings.map((o: any) => ({
        id: o.id,
        supplierOfferingId: o.id,
        masterProductId: o.masterProductId,
        supplierId: o.supplierId,
        name: o.supplierName,
        supplierName: o.supplierName,
        supplierLogoUrl: o.supplierLogoUrl,
        supplierVerified: o.supplierVerified,
        price: o.price,
        currency: o.currency,
        stock: o.stock,
        purity: o.purity ? `${o.purity}%` : null,
        grade: o.grade,
        moq: o.moqKg ? `${o.moqKg} kg` : null,
        moqKg: o.moqKg,
        packaging: o.packaging,
        leadTimeDays: o.leadTimeDays,
        leadTime: o.leadTimeDays ? `${o.leadTimeDays} days` : null,
        coaAvailable: o.coaAvailable,
        msdsAvailable: o.msdsAvailable,
        exportReady: o.exportReady,
        availabilityStatus: o.availabilityStatus,
        moderationStatus: o.moderationStatus,
        responseRate: o.responseRate,
        averageResponseTimeSeconds: o.averageResponseTimeSeconds,
        formattedResponseTime: o.formattedResponseTime,
      }));
    }

    // Fallback: try legacy UUID endpoint only if idOrCode looks like a UUID
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (uuidPattern.test(idOrCode)) {
      const res = await fetch(resolveApiUrl(`/api/v1/products/${encodeURIComponent(idOrCode)}/suppliers`), {
        cache: "no-store",
      });
      if (res.ok) return res.json();
    }
  } catch {
    // Network or server error
  }

  return [];
}

/**
 * Prefetches supplier offerings map for a batch of products on the server
 * so catalog and category pages hydrate with full offerings and pricing in SSR HTML.
 */
export async function fetchOfferingsMapForProducts(
  products: Array<{ id: string; productCode?: string }>
): Promise<Record<string, any[]>> {
  const entries = await Promise.all(
    products.map(async (p) => {
      const key = p.productCode || p.id;
      if (!key) return null;
      const offerings = await fetchProductSuppliers(key);
      return [key, offerings] as const;
    })
  );

  const map: Record<string, any[]> = {};
  for (const entry of entries) {
    if (entry) {
      map[entry[0]] = entry[1];
    }
  }
  return map;
}