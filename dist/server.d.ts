/** Server-only game presence. Never pass the game credential to a browser. */
export interface CompanionAccount {
    slot: number;
    userId: string;
    displayName: string;
    presetKey?: string;
    kind: "COMPANION";
}
export declare function companionPresence(options: {
    apiBase: string;
    slug: string;
    key: string;
}): (slots: number[]) => Promise<CompanionAccount[]>;
//# sourceMappingURL=server.d.ts.map