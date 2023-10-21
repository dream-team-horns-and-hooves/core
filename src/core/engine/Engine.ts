import type { PreviewCanvas } from './Canvas';
import type { Storage } from './Storage';
import type { VideoStorageUnit } from './Storage/VideoStorageUnit';
import type { VideoSegments } from './Segments/video';
import type { VideoSegment } from './Segments/video/VideoSegment';
import type { ImageSegments } from './Segments/images';
import { Filters, ImagePosition } from '../multimedia-controller/types';

interface Options {
    canvas: PreviewCanvas;
    storage: Storage;
    videoSegments: VideoSegments;
    imageSegments: ImageSegments;
}

export class Engine {
    canvas: PreviewCanvas;
    storage: Storage;
    videoSegments: VideoSegments;
    imageSegments: ImageSegments;

    lastIdVideoThatWasPlayed: number = null;
    incrementIdx: number = -1;

    lastStatus: 'pending' | 'playing' | 'pausing' | 'piss' = 'pending';
    status: 'pending' | 'playing' | 'pausing' | 'piss' = 'pending';

    previewCounter: number = 0;
    previewTimestamp: number = 0;

    lastPreview: VideoFrame = null;
    lastPlayingFrame: VideoFrame = null;

    constructor(opts: Options) {
        this.canvas = opts.canvas;
        this.storage = opts.storage;
        this.videoSegments = opts.videoSegments;
        this.imageSegments = opts.imageSegments;
    }

    nextVideo() {
        const order = this.videoSegments.getOrder();
        const current = order.findIndex(id => id === this.lastIdVideoThatWasPlayed);

        if (this.incrementIdx === current + 1) return;

        this.incrementIdx = current;

        this.iWantToRender();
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
        console.log('---------- nextIdx', nextIdx);
        const order = this.videoSegments.getOrder();
        const videoId = order[nextIdx];

        if (videoId == null) {
            return;
        }

        this.lastIdVideoThatWasPlayed = videoId;

        console.log('---------------', this.lastIdVideoThatWasPlayed);

        return videoId;
    }

    iWantToRender() {
        console.log('iWantToRender FIRST status', this.status);
        const videoId = this.whichVideoShouldIPutOnRender();

        if (videoId == null) return;

        const videoItem = this.videoSegments.getItemById(videoId);
        const api = this.storage.getVideoInstanceById(videoId);

        console.log(videoId);

        this.setStatus('playing');

        this.startingRenderProcess(api, videoItem);
    }

    resetRender() {
        console.log('resetRender');
        this.setStatus('pending');
        this.incrementIdx = -1;
        this.warForAllWithOutId();

        if (this.lastPreview) {
            this.lastPreview.close();
            this.lastPreview = null;
        }

        const order = this.videoSegments.getOrder();

        if (order.length > 0) {
            this.renderFirstFrame(order[0]);
        } else {
            this.idle();
        }
    }

    async startingRenderProcess(api: any, videoItem: any) {
        console.log('----- videoItem', videoItem);

        const decoder = api.getDecoder();

        if (videoItem.status === 'slice') {
            console.log('---------------> slice <---------------');

            const range = videoItem.whereIsStart();
            console.log('range', range);

            const chunks = api.getVideoChunks().slice(range.start, range.end + 1);
            console.log(chunks);

            api.callback((frame: VideoFrame) => {
                if (frame.timestamp >= this.previewTimestamp) {
                    this.draw(frame);
                }

                frame.close();
            });

            for (let idx = 0; idx < chunks.length; idx += 1) {
                if (this.status === 'piss' || this.status === 'pending') {
                    return;
                }

                if (idx + range.start < range.currentFrame) {
                    if (this.lastStatus === 'piss') {
                        console.log('Key RENDER!!!!!!!!!!!');
                        decoder.decode(chunks[idx]);
                    }

                    continue;
                }

                const chunk = chunks[idx];

                videoItem.watchingMovement(chunk.type, idx + range.start);

                if (this.status === 'pausing') {
                    videoItem.setStatus(idx + range.start);
                    return;
                }

                decoder.decode(chunk);
                await new Promise(res => setTimeout(res, 1000 / 30));
            }

            await decoder.flush();
        }

        if (videoItem.status === 'full') {
            console.log('---------------> full <---------------');

            const range = videoItem.whereIsStart();
            console.log('>>>>>>>>>>>>>>>>>>>>>>', range);

            // let chunks = api.getVideoChunks();
            let chunks = api.getVideoChunks().slice(range.start, range.end + 1);
            console.log(chunks);
            if (this.lastStatus === 'pausing') {
                console.log('================');
                // chunks = api.getVideoChunks().slice(range.currentFrameIdx, range.end + 1);
            }

            api.callback((frame: VideoFrame) => {
                this.draw(frame);
                frame.close();
            });

            for (let idx = 0; idx < chunks.length; idx += 1) {
                if (this.status === 'piss' || this.status === 'pending') {
                    return;
                }

                if (idx + range.start < range.currentFrame) continue;

                const chunk = chunks[idx];

                videoItem.watchingMovement(chunk.type, idx + range.start);

                if (this.status === 'pausing') {
                    videoItem.setStatus(idx + range.start);
                    return;
                }

                decoder.decode(chunk);

                await new Promise(res => setTimeout(res, 1000 / 30));
            }

            await decoder.flush();
        }

        this.nextVideo();
    }

    warForAllWithOutId() {
        const order = this.videoSegments.getOrder();

        for (const id of order) {
            const seg = this.videoSegments.getItemById(id);
            seg.war('full');
            seg.reset();
        }
    }

    warForAll(videoIdSplit: number) {
        const order = this.videoSegments.getOrder();

        for (const id of order) {
            if (id === videoIdSplit) continue;
            const seg = this.videoSegments.getItemById(id);
            seg.war('full');
            seg.reset();
        }
    }

    async startingPreviewProcess(api: VideoStorageUnit, segment: any) {
        const range = segment.whereIsStart();
        const chunks = api.getVideoChunks().slice(range.start, range.currentFrame + 1);
        const decoder = api.getDecoder();

        let idx = 0;

        api.callback((frame: VideoFrame) => {
            if (frame.timestamp === this.previewTimestamp) {
                this.previewDraw(frame);
            } else {
                frame.close();
            }
        });

        for (const chunk of chunks) {
            decoder.decode(chunk);
            idx += 1;
        }

        await decoder.flush();
        // this.previewTimestamp = null;
    }

    getImages() {
        if (this.lastIdVideoThatWasPlayed == null) return [];

        const imageSegments = this.imageSegments.getImagesByVideoId(this.lastIdVideoThatWasPlayed);
        const positions = this.imageSegments.positions;

        if (imageSegments && Array.isArray(imageSegments)) {
            return imageSegments.map(segment => {
                return { image: segment.image, position: positions.get(segment.id) };
            });
        }

        return [];
    }

    renderWithSavedPreview() {
        this.draw(this.lastPreview);
    }

    async previewDraw(frame: VideoFrame) {
        if (this.lastPreview !== null) {
            this.lastPreview.close();
            this.lastPreview = null;
        }

        this.draw(frame);
        this.lastPreview = frame;
    }

    draw(frame: VideoFrame) {
        const filter = this.getFilter();
        const images = this.getImages();

        this.canvas.draw(frame, images, filter);
    }

    getFilter() {
        if (this.lastIdVideoThatWasPlayed == null) return null;
        const videoSegment = this.videoSegments.getItemById(this.lastIdVideoThatWasPlayed);
        return videoSegment.filter;
    }

    async updatePositionImageOnCanvas(imageId: number, position: ImagePosition) {
        // this.setStatus('pausing');
        this.imageSegments.changePositionForImage(imageId, position);
        // const store = this.storage.getVideoInstanceById(this.lastIdVideoThatWasPlayed);
        // const chunks = store.getVideoChunks();
        // const seg = this.videoSegments.getItemById(this.lastIdVideoThatWasPlayed);
        // const kIdx = seg.lastKeyFrameIdx;
        // const LIdx = seg.lastFrameIdx;

        // const decoder = store.getDecoder();

        // store.callback((frame: VideoFrame) => {
        //     if (frame.timestamp === chunks[LIdx].timestamp) {
        //         this.draw(frame);
        //     }
        //     frame.close();
        // });

        // const ch = chunks.slice(kIdx, LIdx + 1);

        // for (const c of ch) {
        //     decoder.decode(c);
        // }

        // await decoder.flush();
    }

    iWantToPauseRender() {
        // if (this.status === 'playing') {
        this.setStatus('pausing');
        // }
    }

    async renderFirstFrame(videoId: number) {
        this.lastIdVideoThatWasPlayed = videoId;

        const api = this.storage.getVideoInstanceById(videoId);
        const firstChunk = api.getVideoChunks()[0];
        const decoder = api.getDecoder();

        api.callback((frame: VideoFrame) => {
            this.previewDraw(frame);
            frame.close();
        });

        decoder.decode(firstChunk);
        await decoder.flush();
    }

    renderPreview(videoId: number, timestamp: number) {
        this.setStatus('piss');

        this.lastIdVideoThatWasPlayed = videoId;

        const segment = this.videoSegments.getItemById(videoId);
        const api = this.storage.getVideoInstanceById(videoId);

        const currentChunks = api.getVideoChunks();

        const currentFrameIdx = this.__findClosestFrame(currentChunks, timestamp);
        const previousKeyIdx = this.__findByIndex(currentFrameIdx, currentChunks);

        this.previewTimestamp = currentChunks[currentFrameIdx].timestamp;

        segment.setNew(previousKeyIdx, currentFrameIdx);
        segment.war('slice');

        this.warForAll(videoId);

        console.log({ previousKeyIdx, currentFrameIdx });

        this.startingPreviewProcess(api, segment);
    }

    idle() {
        this.canvas.clear();
    }

    applyFilter(videoId: number, filter: Filters) {
        // this.iWantToPauseRender();

        this.videoSegments.applyFilterToSegment(videoId, filter);

        if (this.status === 'piss') {
            this.renderWithSavedPreview();
        }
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
