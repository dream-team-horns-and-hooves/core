import type { DecoderOptions, MediaInfo, DecodedVideoFramesResultFn, DecodedAudioFramesResultFn } from '../types/decoder';
/**
 * Класс, представляющий декодер медиа-данных.
 */
export declare class Decoder {
    private demuxer;
    private videoDecoder;
    private audioDecoder;
    buffer: any;
    /**
     * Создает новый экземпляр класса Decoder.
     *
     * @param {ArrayBuffer} target - Целевые медиа-данные для декодирования.
     * @param {DecoderOptions} options - Опции для декодера.
     */
    constructor(target: ArrayBuffer, options?: DecoderOptions);
    /**
     * Выполняет настройку медиа-данных для декодирования
     *
     * @returns {Promise<MediaInfo>} Объект, представляющий информацию о медиа.
     * @public
     */
    setupMedia(): Promise<MediaInfo>;
    /**
     * Регистрирует обработчик для декодированных видео-кадров.
     *
     * @param {DecodedVideoFramesResultFn} callback - Функция обратного вызова для видео-кадров.
     * @public
     */
    onVideoFrames(callback: DecodedVideoFramesResultFn): void;
    /**
     * Регистрирует обработчик для декодированных аудио-фреймов.
     *
     * @param {DecodedAudioFramesResultFn} callback - Функция обратного вызова для аудио-фреймов.
     * @public
     */
    onAudioFrames(callback: DecodedAudioFramesResultFn): void;
    /**
     * Начинает процесс декодирования медиа-данных.
     * @public
     */
    startDecode(): Promise<void>;
}
