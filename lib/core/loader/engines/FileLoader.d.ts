import { IFileLoaderEngine } from '@/core/types/loader';
/**
 * FileLoader
 *
 */
export declare class FileLoader implements IFileLoaderEngine {
    file: File;
    ready: boolean;
    constructor();
    getData(event: Event): Promise<void>;
    load(): Promise<unknown>;
}
