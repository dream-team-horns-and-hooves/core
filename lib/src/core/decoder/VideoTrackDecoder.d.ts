import type { SendedFrames, VideoTrackDecoderOptions } from '../types/decoder';
import type { VideoTrackInfo } from '../types/demuxer';
export declare class VideoTrackDecoder {
    private demuxer;
    private decoder;
    private emitter;
    private frames;
    private videoTrackInfo;
    private outputFramesSize;
    private samplesCount;
    private decodedFramesCount;
    private _sendFramesCallback;
    constructor(options?: VideoTrackDecoderOptions);
    /**
     * Инициализирует декодер с буфером видео.
     * @param {ArrayBuffer} buffer - Буфер видео.
     * @returns {Promise<VideoTrackInfo>} - Информация о видео-дорожке.
     */
    initializeWithBuffer(buffer: ArrayBuffer): Promise<VideoTrackInfo>;
    /**
     * Регистрирует обработчик для получения фреймов.
     * @param {(value: SendedFrames) => void} callback - Обработчик фреймов.
     */
    onFrames(callback: (value: SendedFrames) => void): void;
    /**
     * Выполняет декодирование и отправку фреймов.
     */
    flush(): void;
    /**
     * Сохраняет декодированный фрейм, создает и отправляет фреймы по мере накопления.
     * @param {VideoFrame} frame - Декодированный видео-фрейм.
     * @private
     */
    private saveFrame;
    /**
     * Отправляет собранные фреймы, если достигнут интервал вывода или завершена операция декодирования.
     * @private
     */
    private sendFrames;
    /**
     * Создает видео-chunk для декодированного видео-sample-a.
     * @param {VideoSample} sample - Видео-sample для создания видео-chunk-a.
     * @returns {EncodedVideoChunk} - Созданный видео-chunk.
     * @private
     */
    private makeChunk;
    /**
     * Проверяет, достигнут ли интервал вывода фреймов.
     * @private
     * @returns {boolean} - true, если интервал достигнут, иначе false.
     */
    private get isFrameOutputIntervalReached();
    /**
     * Проверяет, завершена ли операция декодирования.
     * @private
     * @returns {boolean} - true, если декодирование завершено, иначе false.
     */
    private get isDecodingComplete();
    /**
     * Обработчик завершения демультиплексирования.
     * @private
     */
    private onDemuxComplete;
    /**
     * Обработчик завершения декодирования.
     * @private
     */
    private onDecodeComplete;
}
