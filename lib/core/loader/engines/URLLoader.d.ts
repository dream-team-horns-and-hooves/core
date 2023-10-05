import { IUrlLoaderEngine } from '@/core/types/loader';
/**
 * UrlLoader
 *
 */
export declare class URLLoader implements IUrlLoaderEngine {
    ready: boolean;
    file: any;
    url: string;
    constructor(url: string);
    fetchData(): Promise<void>;
    load(): Promise<unknown>;
}
