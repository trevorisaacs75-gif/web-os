import { useCallback, useEffect, useState } from "react";
import type { Asset, Data, Debt, Flow } from "./types";

const KEY = "hermes-kubera-os:wealth:v1";

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

function load(): Data {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const d = JSON.parse(raw) as Partial<Data>;
      return { assets: d.assets ?? [], debts: d.debts ?? [], flows: d.flows ?? [] };
    }
  } catch {
    /* fall through to empty state */
  }
  return { assets: [], debts: [], flows: [] };
}

export function useStore() {
  const [data, setData] = useState<Data>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* storage unavailable */
    }
  }, [data]);

  const addAsset = useCallback((a: Omit<Asset, "id">) => {
    setData((d) => ({ ...d, assets: [{ ...a, id: uid() }, ...d.assets] }));
  }, []);
  const removeAsset = useCallback((id: string) => {
    setData((d) => ({ ...d, assets: d.assets.filter((x) => x.id !== id) }));
  }, []);

  const addDebt = useCallback((a: Omit<Debt, "id">) => {
    setData((d) => ({ ...d, debts: [{ ...a, id: uid() }, ...d.debts] }));
  }, []);
  const removeDebt = useCallback((id: string) => {
    setData((d) => ({ ...d, debts: d.debts.filter((x) => x.id !== id) }));
  }, []);

  const addFlow = useCallback((a: Omit<Flow, "id">) => {
    setData((d) => ({ ...d, flows: [{ ...a, id: uid() }, ...d.flows] }));
  }, []);
  const removeFlow = useCallback((id: string) => {
    setData((d) => ({ ...d, flows: d.flows.filter((x) => x.id !== id) }));
  }, []);

  return { data, addAsset, removeAsset, addDebt, removeDebt, addFlow, removeFlow };
}
