import { Demuxer } from '../demuxer';
import { AbstractMediaTrackDecoder } from './AbstractMediaTrackDecoder';
import type { AudioDecoderOptions, DecodedAudioFrame, GettingSamplesStatus } from '../types/decoder';
import type { AudioTrackInfo } from '../types/demuxer';
/**
 * Класс `AudioTrackDecoder` представляет собой декодер аудио-треков.
 * Он наследует абстрактный класс `AbstractMediaTrackDecoder`.
 */
export declare class AudioTrackDecoder extends AbstractMediaTrackDecoder<DecodedAudioFrame> {
    private decoder;
    private trackInfo;
    /**
     * Создает экземпляр класса `AudioTrackDecoder`.
     *
     * @param {Demuxer} demuxer - Объект Demuxer, предоставляющий доступ к данным аудио-трека.
     * @param {AudioDecoderOptions} options - Дополнительные опции для настройки декодера аудио.
     */
    constructor(demuxer: Demuxer, options?: AudioDecoderOptions);
    /**
     * Инициализирует декодер аудио.
     *
     * @returns {Promise<void>} Promise, разрешающийся после инициализации декодера.
     * @public
     */
    initializeDecoder(): Promise<void>;
    /**
     * Получает информацию о аудио-треке.
     *
     * @returns {AudioTrackInfo | null} Информация о аудио-треке и null, если информация отсутствует
     * @public
     */
    getTrackInfo(): AudioTrackInfo | null;
    /**
     * Получает готовые аудио-samples для декодирования.
     *
     * @returns {Promise<GettingSamplesStatus>} Promise, разрешающийся после получения samples.
     * @public
     */
    getReadySamples(): Promise<GettingSamplesStatus>;
    /**
     * Создает аудио-chunk для декодированного аудио-sample.
     *
     * @param {AudioSample} sample - Аудио-sample для создания аудио-chunk.
     * @returns {EncodedAudioChunk} - Созданный аудио-chunk.
     * @private
     */
    private makeChunk;
    /**
     * Сохраняет декодированный аудио-фрейм и отправляет его по мере накопления.
     *
     * @param {AudioData} frame - Декодированный аудио-фрейм.
     * @private
     */
    private saveFrame;
    /**
     * @protected
     */
    protected onDemuxComplete(): Promise<void>;
    /**
     * @protected
     */
    protected onDecodeComplete(): Promise<void>;
}
