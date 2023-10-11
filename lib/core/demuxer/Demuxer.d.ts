import type { DemultiplexCallback, VideoTrackInfo, AudioTrackInfo } from '@/core/types/demuxer';
export declare class Demuxer {
    private source;
    private videoTrack;
    private audioTrack;
    /**
     * Создает экземпляр класса Demuxer и инициализирует его.
     *
     * @param {ArrayBuffer} buffer - ArrayBuffer, содержащий данные MP4-файла.
     */
    constructor(buffer: ArrayBuffer);
    /**
     * Получает информацию о видео-треке, если он есть.
     *
     * @returns {VideoTrackInfo | null} Информация о видео-треке, такая как длительность, частота кадров, кодек и прочее.
     */
    getVideoTrackInfo(): VideoTrackInfo | null;
    /**
     * Получает информацию о аудио-треке, если он есть.
     *
     * @returns {AudioTrackInfo | null} Информация о аудио-треке, такая как длительность, битрейт, кодек и прочее.
     */
    getAudioTrackInfo(): AudioTrackInfo | null;
    /**
     * Освобождает память, выделенную для использованных samples (как для видео, так и для аудио).
     *
     * @param {number} trackId - Идентификатор трека, для которого освобождается память.
     * @param {number} countSamples - Количество использованных samples, для которых освобождается память.
     */
    deleteUsedVideoSamples(trackId: number, countSamples: number): void;
    /**
     * Начинает демультиплексирование видео-трека и передает данные через функцию обратного вызова.
     *
     * @param {number} trackId - ID трека, для которого начинается обработка.
     * @param {DemultiplexCallback} cb - Функция обратного вызова для получения данных (samples) для видео или аудио.
     */
    demultiplex(trackId: number, cb: DemultiplexCallback): void;
    /**
     * Извлекает информацию о видео и аудио из метаданных медиа.
     *
     * @private
     */
    private parseMediaMetadata;
    /**
     * Внутренний метод для получения заголовка видео из трека.
     *
     * @param {MP4VideoTrack} videoTrack - Видео-трек для извлечения заголовка.
     * @returns {Uint8Array} Заголовок видео.
     * @throws {Error} Если не найден avcC, hvcC, vpcC или av1C box.
     * @private
     */
    private getVideoDescription;
}
