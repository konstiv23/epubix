import { default as JSZip } from 'jszip';
import { OpfData, TocEntry } from './types';
export declare function parseToc(zip: JSZip, opfData: OpfData): Promise<TocEntry[]>;
