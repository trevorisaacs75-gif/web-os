export type Currency = "USD" | "KYD";

export const ASSET_CATEGORIES = ["Cash", "Investments", "Real Estate", "Business", "Other"] as const;
export type AssetCategory = (typeof ASSET_CATEGORIES)[number];

export interface Asset {
  id: string;
  name: string;
  category: AssetCategory;
  value: number;
  currency: Currency;
  notes: string;
}

export interface Debt {
  id: string;
  name: string;
  balance: number;
  rate: number;
  monthlyPayment: number;
  currency: Currency;
  notes: string;
}

export type FlowKind = "Income" | "Expense";

export interface Flow {
  id: string;
  name: string;
  kind: FlowKind;
  monthly: number;
  currency: Currency;
}

export interface Data {
  assets: Asset[];
  debts: Debt[];
  flows: Flow[];
}

/** KYD is pegged to USD at 1 KYD = 1.20 USD. */
export const KYD_TO_USD = 1.2;

export const toUSD = (n: number, c: Currency) => (c === "KYD" ? n * KYD_TO_USD : n);
