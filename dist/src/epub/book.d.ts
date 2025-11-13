import { Epub } from './Epub';
import { EpubInputTypes } from './types';
export declare function loadEpubBook(file: EpubInputTypes): Promise<Epub>;
export declare function loadEpubMetadata(file: EpubInputTypes): Promise<{
    coverBase64: string | null;
    title?: string;
    author?: string;
    language?: string;
    identifier?: string;
    cover?: string;
}>;
