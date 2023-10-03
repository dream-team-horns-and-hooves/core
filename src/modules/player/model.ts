interface FramesStreamerParams {
  data?: ImageBitmap[];
  fps?: number;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

class FramesStreamer {
  private _frames: ImageBitmap[];
  private _fps = 25;

  constructor(params?: FramesStreamerParams) {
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

  putFrames(frames: ImageBitmap[]) {
    this._frames = frames;
  }

  clearFrames() {
    this._frames = [];
  }

  setFps(fps: number) {
    this._fps = fps;
  }
}

export { FramesStreamer };
