import type { MP4Sample } from 'mp4box';

export interface DecodedVideoFrame {
    duration: number;
    timestamp: number;
    image: ImageBitmap;
}

export type VideoSample = MP4Sample;

export interface SendedFrames {
    value?: DecodedVideoFrame[];
    done: boolean;
}

export interface VideoTrackDecoderOptions {
    outputFramesSize?: number;
}
