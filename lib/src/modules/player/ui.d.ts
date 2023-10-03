import { FramesStreamer } from "./model";
declare class VideoPlayer {
    private _ctx;
    private _canvas;
    private _model;
    constructor(streamer: FramesStreamer);
    mount(where: Element): void;
    play(): Promise<void>;
    private _putFrame;
}
export { VideoPlayer };
