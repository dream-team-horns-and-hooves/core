import { VideoDemuxer } from '@/core/demuxer';
import { EventEmitter } from '@/core/emitter';

import type { VideoSample, DecodedVideoFrame, SendedFrames, VideoTrackDecoderOptions } from '../types/decoder';
import type { VideoTrackInfo } from '../types/demuxer';

type Events<T> = {
    'demuxing-complete': void;
    'decoded-complete': void;
    'getting-frames': T;
};

const DEFAULT_OUTPUT_FRAMES_SIZE = 100;

export class VideoTrackDecoder {
    private demuxer: VideoDemuxer;
    private decoder: VideoDecoder;
    private emitter: EventEmitter<Events<SendedFrames>>;

    private frames: DecodedVideoFrame[] = [];
    private videoTrackInfo: VideoTrackInfo;

    private outputFramesSize: number;
    private samplesCount: number = 0;
    private decodedFramesCount: number = 0;

    private _sendFramesCallback: (value: SendedFrames) => void | null;

    constructor(options: VideoTrackDecoderOptions = {}) {
        const { outputFramesSize } = options;

        this.outputFramesSize = outputFramesSize ?? DEFAULT_OUTPUT_FRAMES_SIZE;

        this.emitter = new EventEmitter();

        this.emitter.once('demuxing-complete', () => this.onDemuxComplete());
        this.emitter.once('decoded-complete', () => this.onDecodeComplete());
    }

    /**
     * Инициализирует декодер с буфером видео.
     * @param {ArrayBuffer} buffer - Буфер видео.
     * @returns {Promise<VideoTrackInfo>} - Информация о видео-дорожке.
     */
    async initializeWithBuffer(buffer: ArrayBuffer): Promise<VideoTrackInfo> {
        this.demuxer = new VideoDemuxer(buffer);

        this.videoTrackInfo = this.demuxer.getVideoTrackInfo();

        this.decoder = new VideoDecoder({
            output: frame => {
                this.saveFrame(frame);
            },
            error: e => console.error('Decode Error: ', e),
        });

        const config = {
            codec: this.videoTrackInfo.codec,
            description: this.videoTrackInfo.extradata,
        };

        const isConfigSupported = await VideoDecoder.isConfigSupported(config);
        console.log('%cisConfigSupported', 'color: green', isConfigSupported);

        this.decoder.configure(config);

        return this.videoTrackInfo;
    }

    /**
     * Регистрирует обработчик для получения фреймов.
     * @param {(value: SendedFrames) => void} callback - Обработчик фреймов.
     */
    onFrames(callback: (value: SendedFrames) => void) {
        this._sendFramesCallback = callback;
    }

    /**
     * Выполняет декодирование и отправку фреймов.
     */
    flush() {
        this.demuxer.demultiplex(samples => {
            this.samplesCount += samples.length;

            samples.forEach(sample => {
                const chunk = this.makeChunk(sample);
                this.decoder.decode(chunk);
            });

            if (this.samplesCount === this.videoTrackInfo.totalSamples) {
                this.emitter.emit('demuxing-complete');
            }
        });
    }

    /**
     * Сохраняет декодированный фрейм, создает и отправляет фреймы по мере накопления.
     * @param {VideoFrame} frame - Декодированный видео-фрейм.
     * @private
     */
    private saveFrame(frame: VideoFrame) {
        const frameInfo = {
            duration: frame.duration,
            timestamp: frame.timestamp,
        };

        createImageBitmap(frame).then(img => {
            this.decodedFramesCount += 1;

            const decodedVideoFrame = Object.assign(frameInfo, { image: img });
            this.frames.push(decodedVideoFrame);

            frame.close();
            this.sendFrames();

            if (this.isDecodingComplete) {
                this.emitter.emit('decoded-complete');
            }
        });
    }

    /**
     * Отправляет собранные фреймы, если достигнут интервал вывода или завершена операция декодирования.
     * @private
     */
    private sendFrames() {
        if (this._sendFramesCallback == null) return;

        if (this.isFrameOutputIntervalReached || (this.isDecodingComplete && this.frames.length > 0)) {
            this._sendFramesCallback({ value: this.frames, done: false });
            this.frames.length = 0;
        }
    }

    /**
     * Создает видео-chunk для декодированного видео-sample-a.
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
            timestamp: pts_us,
            duration: duration_us,
            data: sample.data,
        });
    }

    /**
     * Проверяет, достигнут ли интервал вывода фреймов.
     * @private
     * @returns {boolean} - true, если интервал достигнут, иначе false.
     */
    private get isFrameOutputIntervalReached(): boolean {
        return this.decodedFramesCount % this.outputFramesSize === 0;
    }

    /**
     * Проверяет, завершена ли операция декодирования.
     * @private
     * @returns {boolean} - true, если декодирование завершено, иначе false.
     */
    private get isDecodingComplete(): boolean {
        return this.decodedFramesCount === this.samplesCount;
    }

    /**
     * Обработчик завершения демультиплексирования.
     * @private
     */
    private onDemuxComplete() {
        this.decoder.flush();
        this.demuxer.deleteUsedVideoSamples();
    }

    /**
     * Обработчик завершения декодирования.
     * @private
     */
    private onDecodeComplete() {
        if (this.frames.length > 0) this.frames.length = 0;
        if (this._sendFramesCallback) {
            this._sendFramesCallback({ done: true });
        }
    }
}
