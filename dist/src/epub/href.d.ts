export declare function splitHref(href: string): {
    path: string;
    fragment?: string;
};
/**
 * Resolve a href (which may contain `../` or `./` or a fragment) relative to opfFolder.
 * Returns a normalized path (POSIX-like, no leading slash) and the decoded fragment (if any).
 *
 * Examples:
 *  resolveHrefPath("OEBPS/", "Text/14.html#s7") -> { normalized: "OEBPS/Text/14.html", fragment: "s7" }
 *  resolveHrefPath("OEBPS/", "../cover.jpg") -> { normalized: "cover.jpg" }
 */
export declare function resolveHrefPath(opfFolder: string, href: string): {
    normalized: string;
    fragment?: string;
};
