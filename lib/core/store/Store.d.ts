import { VideoStorageUnits } from './VideoStorageUnits';
export declare function singleton<T extends new (...args: any[]) => any>(constructor: T): T;
export declare class Store {
    private static instance;
    videoStorage: VideoStorageUnits;
    constructor();
    static getInstance(): Store;
}
