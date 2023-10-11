import { AbstractMediaTrackDecoder } from './AbstractMediaTrackDecoder';
/**
 * Класс `AudioTrackDecoder` представляет собой декодер аудио-треков.
 * Он наследует абстрактный класс `AbstractMediaTrackDecoder`.
 */
export class AudioTrackDecoder extends AbstractMediaTrackDecoder {
    /**
     * Создает экземпляр класса `AudioTrackDecoder`.
     *
     * @param {Demuxer} demuxer - Объект Demuxer, предоставляющий доступ к данным аудио-трека.
     * @param {AudioDecoderOptions} options - Дополнительные опции для настройки декодера аудио.
     */
    constructor(demuxer, options = {}) {
        super(demuxer, options);
        this.trackInfo = this.demuxer.getAudioTrackInfo();
        if (this.trackInfo) {
            this.setStatus('ready-to-initialize');
        }
    }
    /**
     * Инициализирует декодер аудио.
     *
     * @returns {Promise<void>} Promise, разрешающийся после инициализации декодера.
     * @public
     */
    async initializeDecoder() {
        if (this.status !== 'ready-to-initialize')
            return;
        this.decoder = new AudioDecoder({
            output: audioFrame => {
                this.saveFrame(audioFrame);
            },
            error: err => {
                console.error('Audio Decoder error : ', err);
            },
        });
        const config = {
            codec: this.trackInfo.codec,
            sampleRate: this.trackInfo.sampleRate,
            numberOfChannels: this.trackInfo.channelCount,
        };
        const isConfigSupported = await AudioEncoder.isConfigSupported(config);
        if (isConfigSupported.supported === false) {
            throw new Error('Incorrect audio decoder configuration');
        }
        this.decoder.configure(config);
        this.setStatus('initialized');
    }
    /**
     * Получает информацию о аудио-треке.
     *
     * @returns {AudioTrackInfo | null} Информация о аудио-треке и null, если информация отсутствует
     * @public
     */
    getTrackInfo() {
        return this.trackInfo;
    }
    /**
     * Получает готовые аудио-samples для декодирования.
     *
     * @returns {Promise<GettingSamplesStatus>} Promise, разрешающийся после получения samples.
     * @public
     */
    async getReadySamples() {
        if (this.status !== 'initialized')
            return Promise.resolve({ status: 'wrong' });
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
     * Создает аудио-chunk для декодированного аудио-sample.
     *
     * @param {AudioSample} sample - Аудио-sample для создания аудио-chunk.
     * @returns {EncodedAudioChunk} - Созданный аудио-chunk.
     * @private
     */
    makeChunk(sample) {
        const type = sample.is_sync ? 'key' : 'delta';
        return new EncodedAudioChunk({
            type,
            timestamp: sample.cts,
            duration: sample.duration,
            data: sample.data,
        });
    }
    /**
     * Сохраняет декодированный аудио-фрейм и отправляет его по мере накопления.
     *
     * @param {AudioData} frame - Декодированный аудио-фрейм.
     * @private
     */
    saveFrame(frame) {
        this.frames.push(frame);
        this.decodedFramesCount += 1;
        this.sendFrames();
        if (this.isDecodingComplete) {
            this.emitter.emit('decoded-complete');
        }
    }
    /**
     * @protected
     */
    async onDemuxComplete() {
        console.log('AUDIO onDemuxComplete');
        await this.decoder.flush();
        this.demuxer.deleteUsedVideoSamples(this.trackInfo.id, this.trackInfo.totalSamples);
    }
    /**
     * @protected
     */
    async onDecodeComplete() {
        console.log('AUDIO onDecodeComplete');
        super.onDecodeComplete();
        await this.decoder.flush();
        this.decoder.close();
    }
}
