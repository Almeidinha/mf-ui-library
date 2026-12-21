export type EntryMap = Record<string, string>;

export declare function getEntries(): EntryMap;
export declare function getExports(entries?: EntryMap): Record<string, unknown>;
export declare const SERVER_SAFE_ENTRIES: Set<string>;
