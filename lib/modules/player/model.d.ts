interface FramesStreamerParams {
    data?: ImageBitmap[];
    fps?: number;
}
declare class FramesStreamer {
    private _frames;
    private _fps;
    constructor(params?: FramesStreamerParams);
    stream(): AsyncGenerator<IteratorResult<ImageBitmap, any>, void, unknown>;
    putFrames(frames: ImageBitmap[]): void;
    clearFrames(): void;
    setFps(fps: number): void;
}
export { FramesStreamer };
