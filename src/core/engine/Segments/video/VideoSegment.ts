export class VideoSegment {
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

    setStatus(idx: number) {
        console.log('KEY IDX', this.lastKeyFrameIdx);
        console.log('PAUSE WITH ', idx);

        this.lastFrameIdx = idx;
    }
}
