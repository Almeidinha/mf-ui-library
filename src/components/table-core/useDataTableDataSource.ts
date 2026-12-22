import { useEffect, useMemo, useRef, useState } from "react";

import {
  createDataTableDataSourceCache,
  scopeDataTableDataSourceCache,
  serializeDataTableGetRowsParams,
} from "./dataTableDataSource";
import {
  DataTableDataSource,
  DataTableDataSourceCache,
  DataTableGetRowsParams,
  DataTableGetRowsResponse,
} from "./types";

type DataSourceOptions<T extends Record<string, unknown>> = {
  rows: T[];
  dataSource?: DataTableDataSource<T>;
  serverQuery: DataTableGetRowsParams;
  isSearchPending: boolean;
  providedDataSourceCache?: DataTableDataSourceCache<T>;
  dataSourceCacheTtl?: number;
};
export function useDataTableDataSource<T extends Record<string, unknown>>({
  rows,
  dataSource,
  serverQuery,
  isSearchPending,
  providedDataSourceCache,
  dataSourceCacheTtl,
}: DataSourceOptions<T>) {
  const isServerData = Boolean(dataSource);
  const [serverResponse, setServerResponse] = useState(() => ({
    dataSource,
    rows,
    totalRows: rows.length,
  }));
  const serverRows =
    serverResponse.dataSource === dataSource ? serverResponse.rows : rows;
  const serverTotalRows =
    serverResponse.dataSource === dataSource
      ? serverResponse.totalRows
      : rows.length;
  const [loading, setLoading] = useState(() => Boolean(dataSource));
  const requestVersionRef = useRef(0);
  const requestScope = useMemo(
    () => ({
      dataSource,
      pendingRequests: new Map<string, Promise<DataTableGetRowsResponse<T>>>(),
    }),
    [dataSource],
  );

  const defaultDataSourceCache = useMemo(
    () =>
      dataSource
        ? createDataTableDataSourceCache<T>({
            ttl: dataSourceCacheTtl,
          })
        : null,
    [dataSourceCacheTtl, dataSource],
  );
  const dataSourceCache = useMemo(() => {
    const cache = providedDataSourceCache ?? defaultDataSourceCache;
    return dataSource && cache
      ? scopeDataTableDataSourceCache(cache, dataSource)
      : null;
  }, [dataSource, providedDataSourceCache, defaultDataSourceCache]);
  const cachedServerResponse = useMemo(
    () => (dataSource ? dataSourceCache?.get(serverQuery) : undefined),
    [dataSource, dataSourceCache, serverQuery],
  );
  const sourceRows = isServerData
    ? (cachedServerResponse?.rows ?? serverRows)
    : rows;
  const resolvedLoading = isServerData
    ? (loading || serverResponse.dataSource !== dataSource) &&
      !cachedServerResponse
    : false;

  useEffect(() => {
    requestVersionRef.current += 1;
  }, [dataSource, serverQuery]);

  useEffect(() => {
    if (!dataSource || isSearchPending || cachedServerResponse) {
      return;
    }

    const requestKey = serializeDataTableGetRowsParams(serverQuery);
    const requestVersion = requestVersionRef.current;
    const abortController =
      typeof AbortController === "undefined" ? null : new AbortController();
    const params: DataTableGetRowsParams = abortController
      ? {
          ...serverQuery,
          signal: abortController.signal,
        }
      : serverQuery;

    const existingRequest = requestScope.pendingRequests.get(requestKey);
    const request =
      existingRequest ??
      dataSource
        .getRows(params)
        .then((response) => ({
          rows: response.rows,
          totalRows: response.totalRows,
        }))
        .finally(() => {
          if (requestScope.pendingRequests.get(requestKey) === request) {
            requestScope.pendingRequests.delete(requestKey);
          }
        });

    requestScope.pendingRequests.set(requestKey, request);

    let active = true;
    request
      .then((response) => {
        if (!active || requestVersionRef.current !== requestVersion) {
          return;
        }
        dataSourceCache?.set(serverQuery, response);

        setServerResponse({ dataSource, ...response });
        setLoading(false);
      })
      .catch(() => {
        if (!active || requestVersionRef.current !== requestVersion) {
          return;
        }

        setServerResponse((previous) =>
          previous.dataSource === dataSource
            ? previous
            : { dataSource, rows: [], totalRows: 0 },
        );
        setLoading(false);
      });

    return () => {
      active = false;
      requestScope.pendingRequests.delete(requestKey);
      abortController?.abort();
    };
  }, [
    cachedServerResponse,
    dataSource,
    dataSourceCache,
    isSearchPending,
    serverQuery,
    requestScope,
  ]);

  return {
    sourceRows,
    serverTotalRows: cachedServerResponse?.totalRows ?? serverTotalRows,
    loading: resolvedLoading,
    setLoading,
  };
}
