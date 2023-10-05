export declare class FileController {
    private store;
    constructor();
    addFile(file: File): Promise<void>;
    static readFileAsBuffer(file: File): Promise<ArrayBuffer>;
}
