function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
class FramesStreamer {
    constructor(params) {
        this._fps = 25;
        this._frames = params?.data;
    }
    async *stream() {
        const iterator = this._frames[Symbol.iterator]();
        let imageBitmap = iterator.next();
        while (imageBitmap.value) {
            await sleep(this._fps);
            yield imageBitmap;
            imageBitmap = iterator.next();
        }
    }
    putFrames(frames) {
        this._frames = frames;
    }
    clearFrames() {
        this._frames = [];
    }
    setFps(fps) {
        this._fps = fps;
    }
}
export { FramesStreamer };
