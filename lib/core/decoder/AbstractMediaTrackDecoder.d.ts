import { EventEmitter } from '../../core/emitter';
import type { VideoDecoderOptions, DecodedFramesResult, GettingSamplesStatus } from '../types/decoder';
import { Demuxer } from '../demuxer';
type Events = {
    'demuxing-complete': void;
    'decoded-complete': void;
};
type Status = 'pending' | 'ready-to-initialize' | 'initialized';
/**
 * Абстрактный базовый класс для декодирования медиа-треков (аудио или видео).
 *
 * @abstract
 * @template T - Тип данных, представляющий декодированные кадры
 */
export declare abstract class AbstractMediaTrackDecoder<T> {
    /**
     * Ссылка на объект Demuxer, который используется для разбора медиа-данных.
     *
     * @protected
     * */
    protected demuxer: Demuxer;
    /**
     * Экземпляр EventEmitter, используемый для создания и управления событиями в классе.
     *
     * @protected
     */
    protected emitter: EventEmitter<Events>;
    /**
     * Статус компонента. Помогает запускать или не запускать те или иные действия по обработке медиа.
     *
     * @default 'pending'
     * @protected
     */
    protected status: Status;
    /**
     * Размер выходной очереди фреймов. Определяет, сколько фреймов должно быть в очереди перед отправкой.
     *
     * @protected
     */
    protected outputFramesSize: number;
    /**
     * Счетчик общего количества samples (кадров) в медиа-дорожке.
     *
     * @protected
     */
    protected samplesCount: number;
    /**
     * Счетчик количества декодированных фреймов
     *
     * @protected
     */
    protected decodedFramesCount: number;
    /**
     * Массив для хранения декодированных фреймов
     *
     * @protected
     */
    protected frames: T[];
    /**
     * callback-функция, используемая для отправки декодированных фреймов.
     * @protected
     */
    protected _sendFramesCallback: (result: DecodedFramesResult<T>) => void;
    /**
     * Создает экземпляр AbstractMediaTrackDecoder.
     *
     * @param {Demuxer} demuxer - Demuxer, предоставляющий данные медиа-трека.
     * @param {VideoDecoderOptions} options - Опции декодера видео.
     */
    constructor(demuxer: Demuxer, options?: VideoDecoderOptions);
    /**
     * Инициализирует декодер медиа-трека.
     *
     * @abstract
     * @returns {Promise<void>} Promise, который разрешается после успешной инициализации.
     */
    abstract initializeDecoder(): Promise<void>;
    /**
     * Получает информацию о медиа-треке (аудио или видео).
     * @abstract
     */
    abstract getTrackInfo(): void;
    /**
     * Получает и обрабатывает готовые для декодирования выборки медиа-трека.
     * Например, создание EncodedVideoChunk или EncodedAudioChunk. Вызов decode-метода.
     *
     * @abstract
     * @returns {Promise<GettingSamplesStatus>} Promise, который разрешается после успешной обработки выборок.
     */
    abstract getReadySamples(): Promise<GettingSamplesStatus>;
    /**
     * Обработчик завершения демультиплексирования медиа-трека.
     *
     * @abstract
     */
    protected abstract onDemuxComplete(): Promise<void>;
    /**
     * Устанавливает callback для отправки декодированных кадров.
     *
     * @param {(result: DecodedFramesResult<T>) => void} callback - callback для отправки декодированных кадров.
     */
    onFrames(callback: (result: DecodedFramesResult<T>) => void): void;
    /**
     * Отправляет декодированные кадры по мере накопления или по завершении декодирования.
     *
     * @protected
     */
    protected sendFrames(): void;
    /**
     * Обработчик завершения декодирования медиа-трека.
     *
     * @protected
     */
    protected onDecodeComplete(): void;
    /**
     * Проверяет, завершено ли декодирование всех samples медиа-трека.
     *
     * @protected
     * @returns {boolean} `true`, если декодирование завершено, иначе `false`.
     */
    protected get isDecodingComplete(): boolean;
    /**
     * Проверяет, достигнут ли интервал вывода кадров.
     *
     * @protected
     * @returns {boolean} `true`, если интервал достигнут, иначе `false`.
     */
    protected get isFrameOutputIntervalReached(): boolean;
    /**
     * Устанавливает статус компонента-decoder-a.
     *
     * @param {Status} updatedStatus - Новый статус, который следует установить.
     * @protected
     */
    protected setStatus(updatedStatus: Status): void;
}
export {};
