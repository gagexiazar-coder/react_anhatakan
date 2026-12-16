import { useCallback, useEffect, useState } from "react";

// Սեփական hook՝ API-ից տվյալների բեռնման, սխալի և կրկնակի հարցման տրամաբանության համար։
export function useFetch(loader, dependencies = []) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await loader();
      setData(result);
    } catch (err) {
      setError(err.message || "Տվյալները բեռնել չհաջողվեց։");
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);

  useEffect(() => { reload(); }, [reload]);
  return { data, setData, loading, error, reload };
}
