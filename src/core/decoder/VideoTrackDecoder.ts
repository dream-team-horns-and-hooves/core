import { Demuxer } from '../demuxer';
import { AbstractMediaTrackDecoder } from './AbstractMediaTrackDecoder';

import type { VideoSample, DecodedVideoFrame, VideoDecoderOptions, GettingSamplesStatus } from '../types/decoder';
import type { VideoTrackInfo } from '../types/demuxer';

const sleep = async (ms: number) => await new Promise(res => setTimeout(res, ms));

// const Convert = () =>

// const frameIndex = Math.round(timestamp / 35) % frames.length;

/**
 * Класс `VideoTrackDecoder` представляет собой декодер видео-треков.
 * Он наследует абстрактный класс `AbstractMediaTrackDecoder`.
 */
export class VideoTrackDecoder extends AbstractMediaTrackDecoder<DecodedVideoFrame> {
    private decoder: VideoDecoder;
    private trackInfo: VideoTrackInfo;

    chunks: EncodedVideoChunk[] = [];
    sol: EncodedVideoChunk[][] = [];

    arr: any = [];

    solSize: number = 0;
    count: number = 0;
    inner: number = 0;

    canvas: OffscreenCanvas;
    ctx: any;

    encoder: VideoEncoder;

    _sendFramesCallback: (frame: any) => void;

    /**
     * Создает экземпляр класса `VideoTrackDecoder`.
     *
     * @param {Demuxer} demuxer - Объект demuxer, предоставляющий доступ к данным видео-трека.
     * @param {VideoDecoderOptions} options - Дополнительные опции для настройки декодера видео.
     */
    constructor(demuxer: Demuxer, options: VideoDecoderOptions = {}) {
        super(demuxer, options);

        this.trackInfo = this.demuxer.getVideoTrackInfo();
        this.canvas = new OffscreenCanvas(960, 540);
        this.ctx = this.canvas.getContext('2d');
    }

    /**
     * Инициализирует декодер видео.
     *
     * @returns {Promise<void>} Promise, разрешающийся после инициализации декодера.
     * @public
     */
    public async initializeDecoder(): Promise<void> {
        this.decoder = new VideoDecoder({
            output: videoFrame => {
                this.inner += 1;
                this.saveFrame(videoFrame);
            },
            error: e => {
                console.log('Video Decode Error: ', e);
                console.dir(e);
            },
        });

        //         const { supported } = await VideoDecoder.isConfigSupported(config);
        // if (supported) {
        //   const decoder = new VideoDecoder(init);
        //   decoder.configure(config);
        // } else {
        //   // Try another config.
        // }

        const config: VideoDecoderConfig = {
            codec: this.trackInfo.codec,
            // codedWidth: 1920,
            // codedHeight: 1080,
            // displayAspectWidth: 1920,
            // displayAspectHeight: 1080,
            description: this.trackInfo.extradata,
            hardwareAcceleration: 'prefer-hardware',
            optimizeForLatency: true,
        };

        const isConfigSupported = await VideoDecoder.isConfigSupported(config);

        if (isConfigSupported.supported === false) {
            throw new Error('Incorrect video decoder configuration');
        }

        this.decoder.configure(config);
    }

    /**
     * @returns {VideoTrackInfo} Информация о видео-треке.
     * @public
     */
    public getTrackInfo(): VideoTrackInfo {
        return this.demuxer.getVideoTrackInfo();
    }

    // /**
    //  * @returns {Promise<GettingSamplesStatus>} Promise, разрешающийся после получения samples.
    //  * @public
    //  */
    // public async getReadySamples(): Promise<GettingSamplesStatus> {
    // public async getReadySamples(): Promise<any> {
    //     return new Promise(resolve => {
    //         this.demuxer.demultiplex(this.trackInfo.id, samples => {
    //             console.log(samples);
    //             this.samplesCount += samples.length;

    //             samples.forEach(sample => {
    //                 const chunk = this.makeChunk(sample);
    //                 this.chunks.push(chunk);
    //                 // this.decoder.decode(chunk);
    //             });

    //             if (this.samplesCount === this.trackInfo.totalSamples) {
    //                 this.emitter.emit('demuxing-complete');
    //                 console.log(this.chunks);

    //                 const d = this.chunks.reduce((acc, item) => acc + item.timestamp, 0);
    //                 console.log(d);

    //                 const n = this.chunks.reduce((acc, item) => acc + item.duration, 0);
    //                 console.log(n);

    //                 // this.saving();

    //                 resolve({ data: this.chunks });
    //             }
    //         });
    //     });
    // }

    public get vDecoder() {
        return this.decoder;
    }

    public async getReadySamples(): Promise<EncodedVideoChunk[]> {
        return new Promise(resolve => {
            this.demuxer.demultiplex(this.trackInfo.id, samples => {
                this.samplesCount += samples.length;

                samples.forEach(sample => {
                    const chunk = this.makeChunk(sample);
                    this.chunks.push(chunk);
                });

                resolve(this.chunks);
            });
        });
    }

    findByIndex(idx: number, chunks: any) {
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

    saving() {
        /*
            14 - 14000
        */

        const ss = this.findByIndex(14, this.chunks);

        console.log('-----------', 14, ss);

        // originalArray.slice(14);
        for (const ch of this.chunks.slice(ss)) {
            this.decoder.decode(ch);
        }
        // const res = [];
        // for (const ch of this.chunks) {
        //     if (ch.type === 'key') {
        //         console.log(ch);
        //         res.push(ch);
        //     }
        //     // this.decoder.decode(ch);
        // }

        // console.log({
        //     TOTAL_LENGTH: this.chunks.length,
        //     KEY_LENGTH: res.length,
        // });
    }

    // function findFrameByTime(videoFrames, currentTime) {
    //     let foundFrame = null;
    //     let elapsedTime = 0;

    //     for (let i = 0; i < videoFrames.length; i++) {
    //         const frame = videoFrames[i];
    //         if (elapsedTime <= currentTime && currentTime < elapsedTime + frame.duration) {
    //             foundFrame = frame;
    //             break;
    //         }
    //         elapsedTime += frame.duration;
    //     }

    //     return foundFrame;
    // }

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

    /**
     * Сохраняет декодированный фрейм, создает и отправляет фреймы по мере накопления.
     *
     * @param {VideoFrame} frame - Декодированный видео-фрейм.
     * @private
     */

    // resizeQuality: 'high',
    private async saveFrame(frame: VideoFrame) {
        // console.log(frame)
        this.sendFrames(frame);
        // super.onFrames(frame);
        // const { width, height } = this.resizeImage(frame.displayWidth, frame.displayHeight, 960, 540);

        // this.ctx.drawImage(frame, 0, 0);

        // if (this.decodedFramesCount % 2 === 0) {
        // const frameInfo = {
        //     duration: frame.duration,
        //     timestamp: frame.timestamp,
        // };

        // const img = await createImageBitmap(this.canvas);

        // const img = await createImageBitmap(frame, {
        //     resizeHeight: height,
        //     resizeWidth: width,
        //     resizeQuality: 'low',
        // });

        // console.log(frame);
        // console.log(img);

        // if (frame.timestamp >= 14000) {
        //     console.log(frame);
        // }

        // this.decodedFramesCount += 1;

        // this.frames.push(Object.assign(frameInfo, { image: img }));

        // img.close()
        // frame.close();

        // this.sendFrames();
        // }

        // if (this.isDecodingComplete) {
        //     console.log(this.decodedFramesCount);
        //     console.log(this.frames);
        //     // this.emitter.emit('decoded-complete');
        // }

        // const frameInfo = {
        //     duration: frame.duration,
        //     timestamp: frame.timestamp,
        // };

        // console.log(frame);

        // await sleep(0);
        // const { width, height } = this.resizeImage(frame.displayWidth, frame.displayHeight, 1280, 720);

        // createImageBitmap(frame) //, { resizeWidth: width, resizeHeight: height })
        //     .then(async img => {
        //         this.decodedFramesCount += 1;

        //         const decodedVideoFrame = Object.assign(frameInfo, { image: img });
        //         this.frames.push(decodedVideoFrame);
        //         console.log(this.decodedFramesCount, decodedVideoFrame);
        //         // frame.close();
        //         // this.sendFrames();

        //         await sleep(10);

        //         if (this.isDecodingComplete) {
        //             this.emitter.emit('decoded-complete');
        //         }
        //     })
        //     .catch(e => console.log(e));
    }

    /**
     * Создает видео-chunk для декодированного видео-sample-a.
     *
     * @param {VideoSample} sample - Видео-sample для создания видео-chunk-a.
     * @returns {EncodedVideoChunk} - Созданный видео-chunk.
     * @private
     */
    private makeChunk(sample: VideoSample): EncodedVideoChunk {
        const pts_us = (sample.cts * 1_000_000) / sample.timescale;
        const duration_us = (sample.duration * 1_000_000) / sample.timescale;

        const type = sample.is_sync ? 'key' : 'delta';

        return new EncodedVideoChunk({
            type: type,
            // timestamp: pts_us,
            // duration: duration_us,
            timestamp: sample.dts,
            duration: sample.duration,
            data: sample.data,
        });
    }

    /**
     * @protected
     */
    protected async onDemuxComplete() {
        console.log('VIDEO onDemuxComplete');

        try {
            await this.decoder.flush();
            // this.demuxer.deleteUsedVideoSamples(this.trackInfo.id, this.trackInfo.totalSamples);
        } catch (e) {
            console.log(e);
        }
    }

    /**
     * @protected
     */
    protected async onDecodeComplete() {
        console.log('VIDEO onDecodeComplete');
        // super.onDecodeComplete();

        // try {
        //     await this.decoder.flush();
        //     this.decoder.close();
        // } catch(e) {
        //     console.log(e)
        // }
    }
}
