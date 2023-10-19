import { MediaDecoder } from './media';

import { Builder } from './export';

const sleep = (fps: number) => new Promise(res => setTimeout(res, 1000 / fps));

class VideoStorage {
    mediaDecoder: MediaDecoder;

    chunks: any[];
    info: any;
    decoder: any;

    callback: any;

    constructor(buffer: ArrayBuffer) {
        this.mediaDecoder = new MediaDecoder({ target: buffer });

        this.callback = this.mediaDecoder.onReadyVideoFrames.bind(this.mediaDecoder);
    }

    async add() {
        const { video } = await this.mediaDecoder.getMediaInfo();
        const chunks = await this.mediaDecoder.getChunks();
        const decoder = this.mediaDecoder.getDecoder();

        this.info = video;
        // this.chunks = chunks.data;
        this.chunks = [];
        this.decoder = decoder;

        return {
            duration: video.duration,
            timescale: video.timescale,
            totalSamples: video.totalSamples,
        };
    }

    prepare(w: number, h: number) {
        const { originalWidth, originalHeight } = this.info;

        const { width, height } = this.resizeImage(originalWidth, originalHeight, w, h);
        const { x, y } = this.calculateCenter(width, height, w, h);

        return { width, height, x, y };
    }

    resizeImage(ow: number, oh: number, maxWidth: number, maxHeight: number) {
        let width = ow;
        let height = oh;

        if (width > maxWidth || height > maxHeight) {
            const aspectRatio = width / height;

            if (width > maxWidth) {
                width = maxWidth;
                height = width / aspectRatio;
            }

            if (height > maxHeight) {
                height = maxHeight;
                width = height * aspectRatio;
            }
        }

        return {
            width,
            height,
        };
    }

    calculateCenter(fw: number, fh: number, cw: number, ch: number) {
        let newWidth, newHeight;

        if (fw / cw > fh / ch) {
            newWidth = cw;
            newHeight = (fh / fw) * cw;
        } else {
            newWidth = (fw / fh) * ch;
            newHeight = ch;
        }

        const x = (cw - newWidth) / 2;
        const y = (ch - newHeight) / 2;

        return { x, y };
    }
}

class Storage {
    state: any = {};
    count: number = 0;

    constructor() {}

    async addVideo(buffer: ArrayBuffer) {
        const videoStorageUnit = new VideoStorage(buffer);
        const data = await videoStorageUnit.add();

        this.count += 1;

        const dataWithId = { id: this.count, ...data };

        this.state[this.count] = videoStorageUnit;

        return dataWithId;
    }

    getById(id: number) {
        return this.state[id];
    }
}

const storage = new Storage();

class PreviewCanvas {
    canvas: any;
    ctx: any;

    w: number;
    h: number;

    constructor() {}

    addCanvas(canvas: any) {
        this.canvas = canvas;
        this.ctx = this.canvas.getContext('2d');

        this.w = this.canvas.width;
        this.h = this.canvas.height;
    }

    draw(frame: VideoFrame) {
        // const { width, height, x, y } = this.video.prepare(this.w, this.h);
        // this.ctx.drawImage(frame, x, y, width, height);
        this.ctx.drawImage(frame, 0, 0, this.w, this.h);
    }

    drawImage(image: ImageBitmap) {
        console.log(image);
        this.ctx.drawImage(image, 0, 0, image.width, image.height);
    }
}

const preview = new PreviewCanvas();

class VideoItem {
    id: number;
    start: number;
    end: number;
    duration: number;
    timescale: number;
    totalSamples: number;

    isVisible: boolean = true;

    lastKeyFrameIdx: number = 0;
    lastFrameIdx: number = 0;
    endFrameIdx: number = 0;
    
    status: 'i_ready_to_start' | 'pause' | 'finish' = 'i_ready_to_start';

    offset: number = 0;

    constructor(opts: any) {
        this.id = opts.id;
        this.start = opts.start;
        this.end = opts.end;
        this.duration = opts.duration;
        this.timescale = opts.timescale;
        this.totalSamples = opts.totalSamples;

        this.endFrameIdx = this.totalSamples - 1;
    }

    setNew(keyIdx: number, idx: number) {
        this.lastKeyFrameIdx = keyIdx;
        this.lastFrameIdx = idx;
    }

    watchingMovement(type: 'key' | 'delta', idx: number) {
        if (type === 'key') {
            this.lastKeyFrameIdx = idx;
        }

        this.lastFrameIdx = idx;
    }

    whereIsStart() {
        return {
            currentFrame: this.lastFrameIdx,
            start: this.lastKeyFrameIdx,
            end: this.endFrameIdx,
        };
    }

    setStatus(status: 'i_ready_to_start' | 'pause' | 'finish', idx: number) {
        console.log('KEY IDX', this.lastKeyFrameIdx);
        console.log('PAUSE WITH ', idx);

        // this.offset = this.lastKeyFrameIdx;

        this.status = status;

        this.lastFrameIdx = idx;
    }
}

class VideoItems {
    items: Record<number, VideoItem> = {};
    order: number[] = [];

    constructor() {}

    setItem(opts: any) {
        const lastItem = this.getLastItem();

        const end = (opts.duration / opts.timescale) * 1_000;

        const startTime = lastItem != null ? lastItem.end : 0;
        const endTime = lastItem != null ? end + lastItem.end : end;

        const unit = {
            id: opts.id,
            start: startTime,
            end: endTime,
            duration: opts.duration,
            timescale: opts.timescale,
            totalSamples: opts.totalSamples,
        };

        const item = new VideoItem(unit);

        this.items[item.id] = item;
        this.order.push(item.id);

        return unit;
    }

    getLastItem(): VideoItem | null {
        const lastId = this.order.at(-1);

        if (lastId) return this.getItemById(lastId);
        return null;
    }

    getItemById(id: number): VideoItem | null {
        if (id in this.items) return this.items[id];
        return null;
    }

    log() {
        console.log({
            items: this.items,
            order: this.order,
        });
    }
}

const videoItems = new VideoItems();

class Engine {
    canvas: PreviewCanvas;

    lastIdVideoThatWasPlayed: number = null;
    incrementIdx: number = -1;

    lastStatus: 'pending' | 'playing' | 'pausing' | 'piss' = 'pending';
    status: 'pending' | 'playing' | 'pausing' | 'piss' = 'pending';

    truch: any[] = [];

    previewCounter: number = 0;
    previewTimestamp: number = 0;

    constructor() {
        this.canvas = preview;
    }

    nextIndex() {
        this.incrementIdx += 1;
        return this.incrementIdx;
    }

    whichVideoShouldIPutOnRender(): number {
        if (this.status === 'pausing' || this.status === 'piss') {
            return this.lastIdVideoThatWasPlayed;
        }

        const nextIdx = this.nextIndex();
        const videoId = videoItems.order[nextIdx];

        this.lastIdVideoThatWasPlayed = videoId;

        return videoId;
    }

    iWantToRender() {
        console.log('status', this.status)

        const videoId = this.whichVideoShouldIPutOnRender();

        if (videoId == null) return;

        const videoItem = videoItems.getItemById(videoId);
        const api = storage.getById(videoId);

        console.log(videoItem, api);

        this.setStatus('playing');
        console.log('status', this.status)
        this.startingRenderProcess(api, videoItem);
    }

    async startingRenderProcess(api: VideoStorage, videoItem: VideoItem) {

        console.log('status', this.status)

        const range = videoItem.whereIsStart();
        console.log('range', videoItem, range);

        // start 120 | currentFrame 128

        const chunks = api.chunks.slice(range.start, range.end + 1);
        console.log('this.previewTimestamp', this.previewTimestamp);
        console.log('chunks', chunks);
        let idx = 0;

        console.log(api.decoder);

        api.callback((frame: VideoFrame) => {
            if (frame.timestamp > this.previewTimestamp) {
                this.canvas.draw(frame);
            }
            // console.log('this.previewTimestamp', this.previewTimestamp)
            frame.close();
        });

        for (; idx < chunks.length; idx += 1) {
            if (this.status === 'piss') {
                return;
            }
            //     videoItem.setStatus('pause', idx + range.start);

            //     return;
            // }

            if (idx + range.start < range.currentFrame) {
                if (this.lastStatus === 'piss') {
                    console.log('Key RENDER!!!!!!!!!!!');
                    api.decoder.decode(chunks[idx])
                }
                // ;
                continue;
            }

            // console.log('idx', idx + range.start);

            const chunk = chunks[idx];

            videoItem.watchingMovement(chunk.type, idx + range.start);

            if (this.status === 'pausing') {
                videoItem.setStatus('pause', idx + range.start);

                return;
            }

            // console.log(chunk);
            api.decoder.decode(chunk);

            await new Promise(res => setTimeout(res, 1000 / 30));
        }

        // await api.decoder.flush();

        // this.iWantToRender();
    }

    async startingPreviewProcess(api: VideoStorage, videoItem: VideoItem) {
        const range = videoItem.whereIsStart();
        const chunks = api.chunks.slice(range.start, range.currentFrame + 1);

        let idx = 0;

        api.callback((frame: VideoFrame) => {
            if (frame.timestamp === this.previewTimestamp) {
                this.canvas.draw(frame);
            }
            frame.close();
        });

        for (const chunk of chunks) {
            api.decoder.decode(chunk);
            idx += 1;
        }

        await api.decoder.flush();
        // this.previewTimestamp = null;
    }

    iWantToPauseRender() {
        this.setStatus('pausing');
    }

    iWantToWatchPreviewOfVideo(id: number, timestamp: number) {
        this.setStatus('piss');

        this.lastIdVideoThatWasPlayed = id;

        const videoItem = videoItems.getItemById(id);
        const api = storage.getById(id);

        const a = this.__findClosestFrame(api.chunks, timestamp);

        const frameIdx = a;
        const keyIdx = this.__findByIndex(a, api.chunks);

        this.previewTimestamp = api.chunks[a].timestamp;

        videoItem.setNew(keyIdx, frameIdx);

        console.log({keyIdx, frameIdx})

        this.startingPreviewProcess(api, videoItem);
    }

    setStatus(status: 'pending' | 'playing' | 'pausing' | 'piss') {
        this.lastStatus = this.status;
        this.status = status;
    }

    __findByIndex(idx: number, chunks: any) {
        const chunk = chunks[idx];

        if (chunk && chunk.type === 'key') {
            return idx;
        }

        let counter = idx - 1;

        while (true) {
            if (counter === 0) return 0;

            const c = chunks[counter];

            if (c && c.type === 'key') {
                return counter;
            }

            counter -= 1;
        }
    }

    __findClosestFrame(frames: any, targetTimelineTimestampMs: any) {
        let closestFrame = null;
        let closestDiff = Infinity;
        let idx = 0;
        let c = 0;

        for (const frame of frames) {
            const frameTimestampMs = frame.timestamp; // convertTimestampToMs(frame.timestamp, videoTimescale);

            const timeDiff = Math.abs(targetTimelineTimestampMs - frameTimestampMs);

            if (timeDiff < closestDiff) {
                closestDiff = timeDiff;
                closestFrame = frame;
                c = idx;
            }

            idx += 1;
        }

        return c;
    }
}

const engine = new Engine();

const images: any = {};

async function createImage(blob: Blob) {
    const img = await createImageBitmap(blob);
    console.log(img);
    preview.drawImage(img);

    const item = {
        videoId: 1,
        position: {
            x: 0,
            y: 0,
        },
        image: img,
    };

    images['1'] = item;
}

async function finish() {
    const result: ArrayBuffer = await builder.start();

    self.postMessage({
        type: 'IS_THIS_THE_END?',
        payload: {
            result,
        },
    });
}

const builder = new Builder();

self.onmessage = async function (event) {
    console.log(event)
    const { type, payload } = event.data;

    if (type === 'init') {
        console.log('FIRST EVENT HERE')
        // preview.addCanvas(payload.canvas);
    }

    if (type === 'add-video') {
        const videoInfo = await storage.addVideo(payload.buffer);

        const unit = videoItems.setItem(videoInfo);

        videoItems.log();

        self.postMessage({
            type: 'getting-info',
            payload: unit,
        });
    }

    if (type === 'I_WANT_TO_ADD_IMAGE') {
        createImage(payload.file);
    }

    if (type === 'I_WANT_TO_START_DECODE_VIDEOS') {
        engine.iWantToRender();
    }

    if (type === 'I_WANT_TO_STOP_DECODE_VIDEOS') {
        engine.iWantToPauseRender();
    }

    if (type === 'I_WANT_TO_GET_PREVIEW_FROM_VIDEO') {
        const { id, timestamp } = payload;
        engine.iWantToWatchPreviewOfVideo(id, timestamp);
    }

    if (type === 'I_WANT_TO_DOWNLOAD_VIDEO') {
        console.log('I_WANT_TO_DOWNLOAD_VIDEO');

        builder.init(videoItems, storage, images);
        finish();
    }
};

function convertTimestampToMs(timestamp: any, timescale: any) {
    return (timestamp / timescale) * 1000;
}

function findClosestFrame(frames: any, targetTimelineTimestampMs: any, videoTimescale: any) {
    let closestFrame = null;
    let closestDiff = Infinity;
    let idx = 0;
    let c = 0;

    for (const frame of frames) {
        const frameTimestampMs = convertTimestampToMs(frame.timestamp, videoTimescale);

        const timeDiff = Math.abs(targetTimelineTimestampMs - frameTimestampMs);

        if (timeDiff < closestDiff) {
            closestDiff = timeDiff;
            closestFrame = frame;
            c = idx;
        }

        idx += 1;
    }

    return c;
}
