import type { MediaInfo, DecodedVideoFramesResultFn, DecodedAudioFramesResultFn } from '../types/decoder';
/**
 * Представляет собой декодер мультимедийных данных для обработки видео- и аудио-потоков.
 */
export declare class MediaDecoder {
    private decoder;
    /**
     * Устанавливает функцию обратного вызова для получения декодированных видео-frames.
     * Видео-frames доставляются до потребителя кусками.
     *
     * @param {DecodedVideoFramesResultFn} callback - Функция, вызываемая при готовности видео-frames.
     * @public
     */
    onReadyVideoFrames: (callback: DecodedVideoFramesResultFn) => void;
    /**
     * Устанавливает функцию обратного вызова для получения декодированных аудио-frames.
     * Аудио-frames доставляются до потребителя кусками.
     *
     * @param {DecodedAudioFramesResultFn} callback - Функция, вызываемая при готовности аудио-frames.
     * @public
     */
    onReadyAudioFrames: (callback: DecodedAudioFramesResultFn) => void;
    /**
     * Создает новый экземпляр MediaDecoder.
     *
     * @param {Object} options - Конфигурационные параметры для декодера мультимедиа.
     * @param {ArrayBuffer} options.target - Мультимедийные данные в форме ArrayBuffer.
     */
    constructor({ target }: {
        target: ArrayBuffer;
    });
    /**
     * Получает информацию о мультимедийных данных и выполняет настройку.
     *
     * @returns {Promise<MediaInfo>} Promise, разрешающийся с информацией о мультимедийных данных.
     * @public
     */
    getMediaInfo(): Promise<MediaInfo>;
    /**
     * Запускает процесс декодирования
     *
     * @public
     */
    processMedia(): void;
}
