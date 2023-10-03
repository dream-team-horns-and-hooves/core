import type { IVideoDemuxer, DemultiplexCallback, VideoTrackInfo } from '@/core/types/demuxer';
export declare class VideoDemuxer implements IVideoDemuxer {
    private source;
    private videoTrack;
    private audioTrack;
    /**
     * Создает экземпляр класса VideoDemuxer и инициализирует его.
     *
     * @param {ArrayBuffer} buffer - ArrayBuffer, содержащий данные MP4-файла.
     */
    constructor(buffer: ArrayBuffer);
    /**
     * Инициализирует demuxer, получая информацию о видео- и аудио-треках.
     * Вызывается в конструкторе.
     */
    initialize(): void;
    /**
     * Получает информацию о видео-треке.
     *
     * @returns {VideoTrackInfo} Информация о видео-треке, такая как длительность, частота кадров, кодек и прочее.
     */
    getVideoTrackInfo(): VideoTrackInfo;
    /**
     * Освобождает память, выделенную для использованных samples видео.
     */
    deleteUsedVideoSamples(): void;
    /**
     * Начинает демультиплексирование видео-трека и передает данные через функцию обратного вызова.
     *
     * @param {DemultiplexCallback} cb - Функция обратного вызова для получения данных samples видео.
     */
    demultiplex(cb: DemultiplexCallback): void;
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
