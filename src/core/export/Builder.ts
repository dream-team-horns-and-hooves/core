import { Encoder } from '../encoder';

export class Builder {
    items: any;
    storage: any;
    images: any;

    encoder: Encoder;

    canvas: any;
    ctx: any;

    count: number = -1;

    frameCounter: number = 0;

    totalCount: number = null;

    currentVideoId: number = 0;

    __resolver: any;

    constructor() {
        this.canvas = new OffscreenCanvas(1920, 1080);
        this.ctx = this.canvas.getContext('2d');

        this.encoder = new Encoder();
        this.encoder.initialize({}, {});
    }

    init(videoItems: any, storage: any, images: any) {
        this.items = videoItems;
        this.storage = storage;
        this.images = images;
    }

    start(): Promise<ArrayBuffer> {
        return new Promise(resolve => {
            this.__resolver = resolve;
            this.process();
        });
    }

    iWantGetVideoForDecoding() {
        this.count += 1;

        const videoId = this.items.order[this.count];

        if (videoId == null) return null;

        this.currentVideoId = videoId;

        const videoStorage = this.storage.getById(videoId);

        this.totalCount += videoStorage.info.totalSamples;

        return videoStorage;
    }

    async process() {
        const v = this.iWantGetVideoForDecoding();

        if (v === null || this.frameCounter === this.totalCount) {
            this.answer();
            return;
        }

        console.log('--->>', v);

        v.callback((frame: VideoFrame) => {
            this.draw(frame);
            frame.close();
        });

        for (const chunk of v.chunks) {
            v.decoder.decode(chunk);
        }

        await v.decoder.flush();

        this.process();
    }

    draw(decodedFrame: VideoFrame) {
        this.ctx.drawImage(decodedFrame, 0, 0, 1920, 1080);

        if (this.currentVideoId in this.images) {
            const i = this.images[this.currentVideoId];
            this.ctx.drawImage(i.image, 100, 100, i.image.width, i.image.height);
        }

        /*
            Рисуй что хочешь
        */

        if (this.currentVideoId === 2) {
            const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
            const data = imageData.data;

            for (let i = 0; i < data.length; i += 4) {
                const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
                data[i] = brightness;
                data[i + 1] = brightness;
                data[i + 2] = brightness;
            }

            this.ctx.putImageData(imageData, 0, 0);
        }

        /*
            Это для фильтров

            const imageData = context.getImageData(0, 0, offscreenCanvas.width, offscreenCanvas.height);

            --> фильтры (код) <--

            const imageData = context.getImageData(0, 0, offscreenCanvas.width, offscreenCanvas.height);
            const data = imageData.data;

            for (let i = 0; i < data.length; i += 4) {
                const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
                data[i] = brightness;
                data[i + 1] = brightness;
                data[i + 2] = brightness;
            }

            context.putImageData(imageData, 0, 0);
        */

        const frame = new VideoFrame(this.canvas, {
            timestamp: (this.frameCounter * 1e6) / 30,
        });

        let needsKeyFrame = this.frameCounter % 300 === 0;

        this.encoder.encode(frame, {
            keyFrame: needsKeyFrame,
        });

        this.frameCounter += 1;

        frame.close();
    }

    async answer() {
        const buffer = await this.encoder.finish();
        this.__resolver(buffer);
    }
}
