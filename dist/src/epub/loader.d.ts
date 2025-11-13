import { default as JSZip } from 'jszip';
export declare function extractEpub(file: File | Blob | ArrayBuffer): Promise<JSZip>;
export declare function getOpfPath(zip: JSZip): Promise<string>;
