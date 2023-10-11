import mp4box from 'mp4box';
/*
    TODO: добавить возможность добавления buffer с помощью стрима
*/
/**
 * Представляет класс для работы с MP4-файлами с использованием библиотеки MP4Box.
 */
export class MP4BoxFile {
    /**
     * Создает экземпляр класса MP4BoxFile.
     *
     * @param {ArrayBuffer} buffer - ArrayBuffer, содержащий данные MP4-файла.
     */
    constructor(buffer) {
        this.file = mp4box.createFile();
        this.file.onError = console.error.bind(console);
        this.file.onReady = this.onReady.bind(this);
        this.file.onSamples = this.onSamples.bind(this);
        this.initializeBuffer(buffer);
    }
    /**
     * Инициализирует буфер данных.
     *
     * @param {ArrayBuffer} buffer - ArrayBuffer, содержащий данные MP4-файла.
     * @private
     */
    initializeBuffer(buffer) {
        const mp4Buffer = buffer;
        mp4Buffer.fileStart = 0;
        this.file.appendBuffer(mp4Buffer);
        this.file.flush();
    }
    /**
     * Обработчик события "onReady".
     *
     * @param {MP4Info} info - Информация о MP4-файле.
     * @private
     */
    onReady(info) {
        this.info = info;
    }
    /**
     * Обработчик события "onSamples".
     *
     * @param {number} _track_id - Идентификатор трека.
     * @param {unknown} _ref - Пользовательский объект (не используется).
     * @param {MP4Sample[]} samples - Samples.
     * @private
     */
    onSamples(_track_id, _ref, samples) {
        this._onChunk(samples);
    }
    /**
     * Выбирает трек для обработки по его ID.
     *
     * @param {number} trackId - ID трека.
     * @private
     */
    selectTrack(trackId) {
        this.file.setExtractionOptions(trackId, null, { nbSamples: 500 });
    }
    /**
     * Получает информацию о MP4-файле.
     *
     * @returns {MP4Info} Информация о MP4-файле.
     */
    getFileInfo() {
        return this.info;
    }
    /**
     * Получает трек по его идентификатору.
     *
     * @param {number} trackId - Идентификатор трека для получения.
     * @returns {Trak | null} Трек с указанным идентификатором или null, если не найден.
     */
    getTrackById(trackId) {
        return this.file.getTrackById(trackId);
    }
    /**
     * Освобождает память, выделенную для данных samples для указанного трека до указанного номера sample (исключая этот номер).
     *
     * @param {number} trackId - Идентификатор трека, для которого будут получены samples.
     * @param {number} sampleNumber - Номер sample, до которого следует освободить память (исключая этот номер).
     */
    releaseMemoryUpToSample(trackId, sampleNumber) {
        this.file.releaseUsedSamples(trackId, sampleNumber);
    }
    /**
     * Начинает обработку MP4-файла для указанного трека (по его ID).
     *
     * @param {number} trackId - ID трека, для которого начинается обработка.
     * @param {DemultiplexCallback} callback - Функция обратного вызова для получения данных samples.
     */
    start(trackId, callback) {
        this._onChunk = callback;
        this.selectTrack(trackId);
        this.file.start();
    }
    /**
     * Останавливает обработку MP4-файла.
     */
    stop() {
        this.file.stop();
    }
}
