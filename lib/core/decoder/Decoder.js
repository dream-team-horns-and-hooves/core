import { Demuxer } from '../../core/demuxer';
import { VideoTrackDecoder } from './VideoTrackDecoder';
import { AudioTrackDecoder } from './AudioTrackDecoder';
/**
 * Класс, представляющий декодер медиа-данных.
 */
export class Decoder {
    /**
     * Создает новый экземпляр класса Decoder.
     *
     * @param {ArrayBuffer} target - Целевые медиа-данные для декодирования.
     * @param {DecoderOptions} options - Опции для декодера.
     */
    constructor(target, options = {}) {
        const { outputVideoFramesSize, outputAudioFramesSize } = options;
        this.demuxer = new Demuxer(target);
        this.buffer = target;
        this.videoDecoder = new VideoTrackDecoder(this.demuxer, { outputFramesSize: outputVideoFramesSize });
        this.audioDecoder = new AudioTrackDecoder(this.demuxer, { outputFramesSize: outputAudioFramesSize });
    }
    /**
     * Выполняет настройку медиа-данных для декодирования
     *
     * @returns {Promise<MediaInfo>} Объект, представляющий информацию о медиа.
     * @public
     */
    async setupMedia() {
        const videoTrackInfo = this.videoDecoder.getTrackInfo();
        const audioTrackInfo = this.audioDecoder.getTrackInfo();
        try {
            await Promise.all([this.videoDecoder.initializeDecoder(), this.audioDecoder.initializeDecoder()]);
        }
        catch (error) {
            throw error;
        }
        return {
            video: videoTrackInfo,
            audio: audioTrackInfo,
        };
    }
    /**
     * Регистрирует обработчик для декодированных видео-кадров.
     *
     * @param {DecodedVideoFramesResultFn} callback - Функция обратного вызова для видео-кадров.
     * @public
     */
    onVideoFrames(callback) {
        this.videoDecoder.onFrames(callback);
    }
    /**
     * Регистрирует обработчик для декодированных аудио-фреймов.
     *
     * @param {DecodedAudioFramesResultFn} callback - Функция обратного вызова для аудио-фреймов.
     * @public
     */
    onAudioFrames(callback) {
        this.audioDecoder.onFrames(callback);
    }
    /**
     * Начинает процесс декодирования медиа-данных.
     * @public
     */
    async startDecode() {
        const { status } = await this.videoDecoder.getReadySamples();
        if (status === 'ok') {
            this.audioDecoder.getReadySamples();
        }
    }
}
