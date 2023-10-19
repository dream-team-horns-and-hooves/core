import type { PreviewCanvas } from './Canvas';
import type { Storage } from './Storage';
import type { VideoStorageUnit } from './Storage/VideoStorageUnit';
import type { VideoSegments } from './Segments/video';
import type { VideoSegment } from './Segments/video/VideoSegment';

interface Options {
    canvas: PreviewCanvas;
    storage: Storage;
    videoSegments: VideoSegments;
}

export class Engine {
    canvas: PreviewCanvas;
    storage: Storage;
    videoSegments: VideoSegments;

    lastIdVideoThatWasPlayed: number = null;
    incrementIdx: number = -1;

    lastStatus: 'pending' | 'playing' | 'pausing' | 'piss' = 'pending';
    status: 'pending' | 'playing' | 'pausing' | 'piss' = 'pending';

    previewCounter: number = 0;
    previewTimestamp: number = 0;

    constructor(opts: Options) {
        this.canvas = opts.canvas;
        this.storage = opts.storage;
        this.videoSegments = opts.videoSegments;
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
        const videoId = this.videoSegments.order[nextIdx];

        this.lastIdVideoThatWasPlayed = videoId;

        return videoId;
    }

    iWantToRender() {
        // console.log('status', this.status);
        // const videoId = this.whichVideoShouldIPutOnRender();
        // if (videoId == null) return;
        // const videoItem = this.videoSegments.getItemById(videoId);
        // const api = this.storage.getById(videoId);
        // console.log(videoItem, api);
        // this.setStatus('playing');
        // console.log('status', this.status);
        // this.startingRenderProcess(api, videoItem);
    }

    async startingRenderProcess(api: any, videoItem: any) {
        // console.log('status', this.status);
        // const range = videoItem.whereIsStart();
        // console.log('range', videoItem, range);
        // // start 120 | currentFrame 128
        // const chunks = api.chunks.slice(range.start, range.end + 1);
        // console.log('this.previewTimestamp', this.previewTimestamp);
        // console.log('chunks', chunks);
        // let idx = 0;
        // console.log(api.decoder);
        // api.callback((frame: VideoFrame) => {
        //     if (frame.timestamp > this.previewTimestamp) {
        //         this.canvas.draw(frame);
        //     }
        //     // console.log('this.previewTimestamp', this.previewTimestamp)
        //     frame.close();
        // });
        // for (; idx < chunks.length; idx += 1) {
        //     if (this.status === 'piss') {
        //         return;
        //     }
        //     //     videoItem.setStatus('pause', idx + range.start);
        //     //     return;
        //     // }
        //     if (idx + range.start < range.currentFrame) {
        //         if (this.lastStatus === 'piss') {
        //             console.log('Key RENDER!!!!!!!!!!!');
        //             api.decoder.decode(chunks[idx]);
        //         }
        //         // ;
        //         continue;
        //     }
        //     // console.log('idx', idx + range.start);
        //     const chunk = chunks[idx];
        //     videoItem.watchingMovement(chunk.type, idx + range.start);
        //     if (this.status === 'pausing') {
        //         videoItem.setStatus('pause', idx + range.start);
        //         return;
        //     }
        //     // console.log(chunk);
        //     api.decoder.decode(chunk);
        //     await new Promise(res => setTimeout(res, 1000 / 30));
        // }
        // await api.decoder.flush();
        // this.iWantToRender();
    }

    async startingPreviewProcess(api: VideoStorageUnit, segment: any) {
        const range = segment.whereIsStart();
        const chunks = api.getVideoChunks().slice(range.start, range.currentFrame + 1);
        const decoder = api.getDecoder();

        let idx = 0;

        api.callback((frame: VideoFrame) => {
            if (frame.timestamp === this.previewTimestamp) {
                this.canvas.draw(frame);
            }
            frame.close();
        });

        for (const chunk of chunks) {
            decoder.decode(chunk);
            idx += 1;
        }

        await decoder.flush();
        // this.previewTimestamp = null;
    }

    iWantToPauseRender() {
        this.setStatus('pausing');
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

        console.log({ previousKeyIdx, currentFrameIdx });

        this.startingPreviewProcess(api, segment);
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
