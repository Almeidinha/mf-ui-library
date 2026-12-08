import {
  DependencyList,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

type UseFetchDataOptions<T> = {
  enabled?: boolean;
  initialData?: T;
};

type UseFetchDataResult<T> = {
  data: T | undefined;
  error: Error | null;
  loading: boolean;
  refetch: () => Promise<T | undefined>;
};

function areDependenciesEqual(
  previousDependencies: DependencyList,
  nextDependencies: DependencyList,
) {
  if (previousDependencies.length !== nextDependencies.length) {
    return false;
  }

  return previousDependencies.every((dependency, index) =>
    Object.is(dependency, nextDependencies[index]),
  );
}

export function useFetchData<T>(
  fetcher: () => Promise<T>,
  dependencies: DependencyList = [],
  options: UseFetchDataOptions<T> = {},
): UseFetchDataResult<T> {
  const { enabled = true, initialData } = options;

  const fetcherRef = useRef(fetcher);
  const dependenciesRef = useRef(dependencies);
  const dependenciesVersionRef = useRef(0);
  const requestIdRef = useRef(0);

  if (!areDependenciesEqual(dependenciesRef.current, dependencies)) {
    dependenciesRef.current = dependencies;
    dependenciesVersionRef.current += 1;
  }

  const dependenciesVersion = dependenciesVersionRef.current;

  const [data, setData] = useState<T | undefined>(initialData);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(enabled);

  useEffect(() => {
    fetcherRef.current = fetcher;
  }, [fetcher]);

  const refetch = useCallback(async (): Promise<T | undefined> => {
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    setLoading(true);
    setError(null);

    try {
      const nextData = await fetcherRef.current();

      if (requestId !== requestIdRef.current) {
        return undefined;
      }

      setData(nextData);
      return nextData;
    } catch (error) {
      if (requestId !== requestIdRef.current) {
        return undefined;
      }

      const resolvedError =
        error instanceof Error ? error : new Error("Failed to fetch data");

      setError(resolvedError);
      return undefined;
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }

    void refetch();

    return () => {
      requestIdRef.current += 1;
    };
  }, [enabled, refetch, dependenciesVersion]);

  return {
    data,
    error,
    loading,
    refetch,
  };
}
