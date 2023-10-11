import { EventEmitter } from '../../core/emitter';
const DEFAULT_OUTPUT_FRAMES_SIZE = 100;
/**
 * Абстрактный базовый класс для декодирования медиа-треков (аудио или видео).
 *
 * @abstract
 * @template T - Тип данных, представляющий декодированные кадры
 */
export class AbstractMediaTrackDecoder {
    /**
     * Создает экземпляр AbstractMediaTrackDecoder.
     *
     * @param {Demuxer} demuxer - Demuxer, предоставляющий данные медиа-трека.
     * @param {VideoDecoderOptions} options - Опции декодера видео.
     */
    constructor(demuxer, options = {}) {
        /**
         * Статус компонента. Помогает запускать или не запускать те или иные действия по обработке медиа.
         *
         * @default 'pending'
         * @protected
         */
        this.status = 'pending';
        /**
         * Счетчик общего количества samples (кадров) в медиа-дорожке.
         *
         * @protected
         */
        this.samplesCount = 0;
        /**
         * Счетчик количества декодированных фреймов
         *
         * @protected
         */
        this.decodedFramesCount = 0;
        /**
         * Массив для хранения декодированных фреймов
         *
         * @protected
         */
        this.frames = [];
        this.emitter = new EventEmitter();
        const { outputFramesSize } = options;
        this.demuxer = demuxer;
        this.outputFramesSize = outputFramesSize ?? DEFAULT_OUTPUT_FRAMES_SIZE;
        this.emitter.once('demuxing-complete', () => this.onDemuxComplete());
        this.emitter.once('decoded-complete', () => this.onDecodeComplete());
    }
    /**
     * Устанавливает callback для отправки декодированных кадров.
     *
     * @param {(result: DecodedFramesResult<T>) => void} callback - callback для отправки декодированных кадров.
     */
    onFrames(callback) {
        this._sendFramesCallback = callback;
    }
    /**
     * Отправляет декодированные кадры по мере накопления или по завершении декодирования.
     *
     * @protected
     */
    sendFrames() {
        if (this._sendFramesCallback == null)
            return;
        if (this.isFrameOutputIntervalReached || (this.isDecodingComplete && this.frames.length > 0)) {
            this._sendFramesCallback({ value: this.frames, done: false });
            this.frames.length = 0;
        }
    }
    /**
     * Обработчик завершения декодирования медиа-трека.
     *
     * @protected
     */
    onDecodeComplete() {
        if (this.frames.length > 0)
            this.frames.length = 0;
        if (this._sendFramesCallback) {
            this._sendFramesCallback({ done: true });
        }
    }
    /**
     * Проверяет, завершено ли декодирование всех samples медиа-трека.
     *
     * @protected
     * @returns {boolean} `true`, если декодирование завершено, иначе `false`.
     */
    get isDecodingComplete() {
        return this.decodedFramesCount === this.samplesCount;
    }
    /**
     * Проверяет, достигнут ли интервал вывода кадров.
     *
     * @protected
     * @returns {boolean} `true`, если интервал достигнут, иначе `false`.
     */
    get isFrameOutputIntervalReached() {
        return this.decodedFramesCount % this.outputFramesSize === 0;
    }
    /**
     * Устанавливает статус компонента-decoder-a.
     *
     * @param {Status} updatedStatus - Новый статус, который следует установить.
     * @protected
     */
    setStatus(updatedStatus) {
        this.status = updatedStatus;
    }
}
