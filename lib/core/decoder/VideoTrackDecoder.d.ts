import { Demuxer } from '../demuxer';
import { AbstractMediaTrackDecoder } from './AbstractMediaTrackDecoder';
import type { DecodedVideoFrame, VideoDecoderOptions, GettingSamplesStatus } from '../types/decoder';
import type { VideoTrackInfo } from '../types/demuxer';
/**
 * Класс `VideoTrackDecoder` представляет собой декодер видео-треков.
 * Он наследует абстрактный класс `AbstractMediaTrackDecoder`.
 */
export declare class VideoTrackDecoder extends AbstractMediaTrackDecoder<DecodedVideoFrame> {
    private decoder;
    private trackInfo;
    /**
     * Создает экземпляр класса `VideoTrackDecoder`.
     *
     * @param {Demuxer} demuxer - Объект demuxer, предоставляющий доступ к данным видео-трека.
     * @param {VideoDecoderOptions} options - Дополнительные опции для настройки декодера видео.
     */
    constructor(demuxer: Demuxer, options?: VideoDecoderOptions);
    /**
     * Инициализирует декодер видео.
     *
     * @returns {Promise<void>} Promise, разрешающийся после инициализации декодера.
     * @public
     */
    initializeDecoder(): Promise<void>;
    /**
     * @returns {VideoTrackInfo} Информация о видео-треке.
     * @public
     */
    getTrackInfo(): VideoTrackInfo;
    /**
     * @returns {Promise<GettingSamplesStatus>} Promise, разрешающийся после получения samples.
     * @public
     */
    getReadySamples(): Promise<GettingSamplesStatus>;
    /**
     * Сохраняет декодированный фрейм, создает и отправляет фреймы по мере накопления.
     *
     * @param {VideoFrame} frame - Декодированный видео-фрейм.
     * @private
     */
    private saveFrame;
    /**
     * Создает видео-chunk для декодированного видео-sample-a.
     *
     * @param {VideoSample} sample - Видео-sample для создания видео-chunk-a.
     * @returns {EncodedVideoChunk} - Созданный видео-chunk.
     * @private
     */
    private makeChunk;
    /**
     * @protected
     */
    protected onDemuxComplete(): Promise<void>;
    /**
     * @protected
     */
    protected onDecodeComplete(): Promise<void>;
}
