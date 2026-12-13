import { useCallback, useEffect, useState } from "react";

function useLoadData(loader, initialData) {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    setError("");
    try {
      const result = await loader();
      setData(result);
      return true;
    } catch (loadError) {
      setError(loadError.message);
      return false;
    }
  }, [loader]);

  useEffect(() => {
    let active = true;
    loader()
      .then((result) => {
        if (active) setData(result);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loader]);

  return { data, loading, error, reload, setError };
}

export default useLoadData;
