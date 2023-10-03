import { ILoaderEngine, ISourceLoader } from '@/core/types/loader';
export declare class SourceLoader implements ISourceLoader {
    protected engine: ILoaderEngine;
    constructor(engine: ILoaderEngine);
    load(): Promise<unknown>;
}
