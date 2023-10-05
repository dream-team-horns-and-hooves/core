import { createCanvas } from "./lib/create-canvas";
class VideoPlayer {
    constructor(streamer) {
        const { canvas, ctx } = createCanvas();
        this._ctx = ctx;
        this._canvas = canvas;
        this._model = streamer;
    }
    mount(where) {
        where.append(this._canvas);
    }
    async play() {
        for await (const frame of this._model.stream()) {
            this._putFrame(frame.value);
        }
    }
    _putFrame(frame) {
        this._ctx.transferFromImageBitmap(frame);
    }
}
export { VideoPlayer };
