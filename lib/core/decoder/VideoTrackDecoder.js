import { AbstractMediaTrackDecoder } from './AbstractMediaTrackDecoder';
const sleep = async (ms) => await new Promise(res => setTimeout(res, ms));
/**
 * Класс `VideoTrackDecoder` представляет собой декодер видео-треков.
 * Он наследует абстрактный класс `AbstractMediaTrackDecoder`.
 */
export class VideoTrackDecoder extends AbstractMediaTrackDecoder {
    /**
     * Создает экземпляр класса `VideoTrackDecoder`.
     *
     * @param {Demuxer} demuxer - Объект demuxer, предоставляющий доступ к данным видео-трека.
     * @param {VideoDecoderOptions} options - Дополнительные опции для настройки декодера видео.
     */
    constructor(demuxer, options = {}) {
        super(demuxer, options);
        this.trackInfo = this.demuxer.getVideoTrackInfo();
    }
    /**
     * Инициализирует декодер видео.
     *
     * @returns {Promise<void>} Promise, разрешающийся после инициализации декодера.
     * @public
     */
    async initializeDecoder() {
        this.decoder = new VideoDecoder({
            output: videoFrame => {
                this.saveFrame(videoFrame);
            },
            error: e => console.error('Video Decode Error: ', e),
        });
        const config = {
            codec: this.trackInfo.codec,
            description: this.trackInfo.extradata,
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
    getTrackInfo() {
        return this.demuxer.getVideoTrackInfo();
    }
    /**
     * @returns {Promise<GettingSamplesStatus>} Promise, разрешающийся после получения samples.
     * @public
     */
    async getReadySamples() {
        return new Promise(resolve => {
            this.demuxer.demultiplex(this.trackInfo.id, samples => {
                this.samplesCount += samples.length;
                samples.forEach(sample => {
                    const chunk = this.makeChunk(sample);
                    this.decoder.decode(chunk);
                });
                if (this.samplesCount === this.trackInfo.totalSamples) {
                    this.emitter.emit('demuxing-complete');
                    resolve({ status: 'ok' });
                }
            });
        });
    }
    /**
     * Сохраняет декодированный фрейм, создает и отправляет фреймы по мере накопления.
     *
     * @param {VideoFrame} frame - Декодированный видео-фрейм.
     * @private
     */
    async saveFrame(frame) {
        const frameInfo = {
            duration: frame.duration,
            timestamp: frame.timestamp,
        };
        createImageBitmap(frame).then(async (img) => {
            this.decodedFramesCount += 1;
            const decodedVideoFrame = Object.assign(frameInfo, { image: img });
            this.frames.push(decodedVideoFrame);
            frame.close();
            this.sendFrames();
            await sleep(10);
            if (this.isDecodingComplete) {
                this.emitter.emit('decoded-complete');
            }
        });
    }
    /**
     * Создает видео-chunk для декодированного видео-sample-a.
     *
     * @param {VideoSample} sample - Видео-sample для создания видео-chunk-a.
     * @returns {EncodedVideoChunk} - Созданный видео-chunk.
     * @private
     */
    makeChunk(sample) {
        const pts_us = (sample.cts * 1000000) / sample.timescale;
        const duration_us = (sample.duration * 1000000) / sample.timescale;
        const type = sample.is_sync ? 'key' : 'delta';
        return new EncodedVideoChunk({
            type: type,
            timestamp: pts_us,
            duration: duration_us,
            data: sample.data,
        });
    }
    /**
     * @protected
     */
    async onDemuxComplete() {
        console.log('VIDEO onDemuxComplete');
        await this.decoder.flush();
        this.demuxer.deleteUsedVideoSamples(this.trackInfo.id, this.trackInfo.totalSamples);
    }
    /**
     * @protected
     */
    async onDecodeComplete() {
        console.log('VIDEO onDecodeComplete');
        super.onDecodeComplete();
        await this.decoder.flush();
        this.decoder.close();
    }
}
