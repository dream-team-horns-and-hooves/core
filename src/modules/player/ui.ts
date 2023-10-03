import { createCanvas } from "./lib/create-canvas";
import { FramesStreamer } from "./model";

class VideoPlayer {
  private _ctx: ImageBitmapRenderingContext;
  private _canvas: HTMLCanvasElement;
  private _model: FramesStreamer;

  constructor(streamer: FramesStreamer) {
    const { canvas, ctx } = createCanvas();

    this._ctx = ctx;
    this._canvas = canvas;
    this._model = streamer;
  }

  mount(where: Element) {
    where.append(this._canvas);
  }

  async play() {
    for await (const frame of this._model.stream()) {
      this._putFrame(frame.value);
    }
  }

  private _putFrame(frame: ImageBitmap) {
    this._ctx.transferFromImageBitmap(frame);
  }
}

export { VideoPlayer };
