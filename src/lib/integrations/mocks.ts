/**
 * Mock integration data. Real implementations would hit Shopify / CRM APIs.
 * Service layer chooses to call these based on per-product-instance toggles.
 */

export interface ShopifyOrder {
  id: string;
  customer: string;
  total: number;
  status: "paid" | "fulfilled" | "refunded";
}
export interface CRMContact {
  id: string;
  name: string;
  email: string;
  stage: "lead" | "qualified" | "customer";
  lastTouch: string;
}

export function fetchShopifyOrders(): ShopifyOrder[] {
  return [
    { id: "#1042", customer: "Aarav Patel", total: 129.0, status: "paid" },
    { id: "#1041", customer: "Mei Lin", total: 84.5, status: "fulfilled" },
    { id: "#1040", customer: "Jordan Diaz", total: 312.0, status: "paid" },
    { id: "#1039", customer: "Sara Cohen", total: 47.99, status: "refunded" },
  ];
}

export function fetchCRMContacts(): CRMContact[] {
  return [
    {
      id: "c_001",
      name: "Aarav Patel",
      email: "aarav@example.com",
      stage: "customer",
      lastTouch: "2026-04-30",
    },
    {
      id: "c_002",
      name: "Priya Shah",
      email: "priya@example.com",
      stage: "qualified",
      lastTouch: "2026-04-28",
    },
    {
      id: "c_003",
      name: "Marco Rossi",
      email: "marco@example.com",
      stage: "lead",
      lastTouch: "2026-04-22",
    },
  ];
}

export function looksLikeOrderQuery(text: string): boolean {
  return /\b(order|orders|refund|shipped|fulfill)/i.test(text);
}

export function looksLikeCRMQuery(text: string): boolean {
  return /\b(lead|leads|contact|contacts|pipeline|customer)/i.test(text);
}
