import { AudioTrackInfo, VideoTrackInfo } from '@/core/types/demuxer';
import { Decoder } from '../../decoder';

export class VideoStorageUnit {
    private decoder: Decoder;

    private video: VideoTrackInfo;
    private audio: AudioTrackInfo;

    private audioChunks: EncodedAudioChunk[];
    private videoChunks: EncodedVideoChunk[];

    callback: any;

    constructor(buffer: ArrayBuffer) {
        this.decoder = new Decoder(buffer);
        this.callback = this.decoder.onVideoFrames.bind(this.decoder);
    }

    async setup() {
        await this.retrieveVideoAudioInfo();
        await this.retrieveVideoAudioChunks();

        return {
            duration: this.video.duration,
            timescale: this.video.timescale,
            countChunks: this.video.totalSamples,
        };
    }

    async retrieveVideoAudioInfo() {
        const media = await this.decoder.setupMedia();

        this.video = media.video;
        this.audio = media.audio;
    }

    async retrieveVideoAudioChunks() {
        const chunks = await this.decoder.getMediaChunks();

        this.audioChunks = chunks.audioChunks;
        this.videoChunks = chunks.videoChunks;
    }

    getVideoChunks() {
        return this.videoChunks;
    }

    getDecoder() {
        return this.decoder.getVideoDecoder();
    }

    // prepare(w: number, h: number) {
    //     const { originalWidth, originalHeight } = this.info;

    //     const { width, height } = this.resizeImage(originalWidth, originalHeight, w, h);
    //     const { x, y } = this.calculateCenter(width, height, w, h);

    //     return { width, height, x, y };
    // }

    // resizeImage(ow: number, oh: number, maxWidth: number, maxHeight: number) {
    //     let width = ow;
    //     let height = oh;

    //     if (width > maxWidth || height > maxHeight) {
    //         const aspectRatio = width / height;

    //         if (width > maxWidth) {
    //             width = maxWidth;
    //             height = width / aspectRatio;
    //         }

    //         if (height > maxHeight) {
    //             height = maxHeight;
    //             width = height * aspectRatio;
    //         }
    //     }

    //     return {
    //         width,
    //         height,
    //     };
    // }
}
