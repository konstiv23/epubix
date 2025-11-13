import { default as JSZip } from 'jszip';
import { EpubBook, EpubChapter, ManifestItem } from './types';
export declare class Epub implements EpubBook {
    metadata: EpubBook["metadata"];
    chapters: EpubBook["chapters"];
    resources: EpubBook["resources"];
    toc: EpubBook["toc"];
    opfFolder?: EpubBook["opfFolder"];
    manifest: Record<string, ManifestItem>;
    private zip;
    private normalizedChapterMap;
    constructor(zip: JSZip, book: EpubBook);
    /**
     * Returns the cover image as a data URL (base64) if available.
     */
    getCoverImageData(): Promise<string | null>;
    /**
     * Returns a chapter’s HTML string by ID or index.
     */
    getChapter(identifier: string | number): EpubChapter | undefined;
    /**
     * Resolve a TOC/manifest href into a normalized path and the fragment, and find the
     * matching chapter index (if any).
     *
     * Returns:
     *  { chapterIndex?: number, fragment?: string, normalizedPath: string }
     */
    resolveHref(href: string): {
        chapterIndex?: number;
        fragment?: string;
        normalizedPath: string;
    };
    /**
     * Return the chapter object and fragment for a given href (TOC/manifest href).
     * If no chapter is matched, chapter will be undefined but fragment is still returned.
     */
    getChapterByHref(href: string): {
        chapter?: EpubChapter;
        fragment?: string;
    };
    /**
     * Fetches a raw file from the EPUB zip.
     */
    getFile(path: string): Promise<ArrayBuffer | null>;
}
