import { MP4Info, MP4Track, MP4Sample, Trak } from 'mp4box';

export interface IMP4BoxFile {
    getFileInfo(): MP4Info | undefined;
    getTrackById(trackId: number): Trak;
    releaseMemoryUpToSample(trackId: number, sampleNumber: number): void;
    start(track: MP4Track, callback: (samples: MP4Sample[]) => void): void;
    stop(): void;
}

export interface VideoTrackInfo {
    duration: number;
    durationInMilliseconds: number;
    framerate: number;
    timescale: number;
    codec: string;
    extradata: Uint8Array;
    totalSamples: number;
    originalWidth: number;
    originalHeight: number;
}

export interface DemultiplexCallback {
    (samples: MP4Sample[]): void;
}

export interface IVideoDemuxer {
    initialize: () => void;
    getVideoTrackInfo: () => VideoTrackInfo;
    demultiplex: (callback: DemultiplexCallback) => void;
}
