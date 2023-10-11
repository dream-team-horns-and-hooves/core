import type { MP4Info, Trak } from 'mp4box';
import type { DemultiplexCallback, IMP4BoxFile } from '@/core/types/demuxer';
/**
 * Представляет класс для работы с MP4-файлами с использованием библиотеки MP4Box.
 */
export declare class MP4BoxFile implements IMP4BoxFile {
    private file;
    private info;
    private _onChunk;
    /**
     * Создает экземпляр класса MP4BoxFile.
     *
     * @param {ArrayBuffer} buffer - ArrayBuffer, содержащий данные MP4-файла.
     */
    constructor(buffer: ArrayBuffer);
    /**
     * Инициализирует буфер данных.
     *
     * @param {ArrayBuffer} buffer - ArrayBuffer, содержащий данные MP4-файла.
     * @private
     */
    private initializeBuffer;
    /**
     * Обработчик события "onReady".
     *
     * @param {MP4Info} info - Информация о MP4-файле.
     * @private
     */
    private onReady;
    /**
     * Обработчик события "onSamples".
     *
     * @param {number} _track_id - Идентификатор трека.
     * @param {unknown} _ref - Пользовательский объект (не используется).
     * @param {MP4Sample[]} samples - Samples.
     * @private
     */
    private onSamples;
    /**
     * Выбирает трек для обработки по его ID.
     *
     * @param {number} trackId - ID трека.
     * @private
     */
    private selectTrack;
    /**
     * Получает информацию о MP4-файле.
     *
     * @returns {MP4Info} Информация о MP4-файле.
     */
    getFileInfo(): MP4Info;
    /**
     * Получает трек по его идентификатору.
     *
     * @param {number} trackId - Идентификатор трека для получения.
     * @returns {Trak | null} Трек с указанным идентификатором или null, если не найден.
     */
    getTrackById(trackId: number): Trak | null;
    /**
     * Освобождает память, выделенную для данных samples для указанного трека до указанного номера sample (исключая этот номер).
     *
     * @param {number} trackId - Идентификатор трека, для которого будут получены samples.
     * @param {number} sampleNumber - Номер sample, до которого следует освободить память (исключая этот номер).
     */
    releaseMemoryUpToSample(trackId: number, sampleNumber: number): void;
    /**
     * Начинает обработку MP4-файла для указанного трека (по его ID).
     *
     * @param {number} trackId - ID трека, для которого начинается обработка.
     * @param {DemultiplexCallback} callback - Функция обратного вызова для получения данных samples.
     */
    start(trackId: number, callback: DemultiplexCallback): void;
    /**
     * Останавливает обработку MP4-файла.
     */
    stop(): void;
}
