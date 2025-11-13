import { default as JSZip } from 'jszip';
import { EpubMetadata, OpfData } from './types';
export declare function getOpfFolder(opfPath: string): string;
export declare function parseOpfMetadata(zip: JSZip, opfPath: string): Promise<EpubMetadata>;
export declare function parseOpf(zip: JSZip, opfPath: string): Promise<OpfData>;
