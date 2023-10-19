import { VideoSegment } from './VideoSegment';

interface SetSegmentOptions {
    id: number;
    duration: number;
    timescale: number;
    countChunks: number;
}

export class VideoSegments {
    segments: Map<number, VideoSegment> = new Map();
    order: number[] = [];

    constructor() {}

    setSegment(opts: SetSegmentOptions) {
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
            countChunks: opts.countChunks,
        };

        const segment = new VideoSegment(unit);

        this.segments.set(segment.id, segment);
        this.order.push(segment.id);

        return unit;
    }

    getLastItem(): VideoSegment | null {
        const lastId = this.order.at(-1);
        return this.getItemById(lastId);
    }

    getItemById(id: number): VideoSegment | null {
        if (this.segments.has(id)) return this.segments.get(id);
        return null;
    }

    size() {
        return this.segments.size;
    }
}
