import mp4box from 'mp4box';
import type { MP4VideoTrack, MP4AudioTrack } from 'mp4box';

import { MP4BoxFile } from './MP4BoxFile';
import type { IVideoDemuxer, IMP4BoxFile, DemultiplexCallback, VideoTrackInfo } from '@/core/types/demuxer';

/*
    * Demuxer (от английского "demultiplexer") - это компонент или программа, которая выполняет процесс демультиплексирования.
    * Демультиплексирование - это процесс разбора и извлечения различных компонентов (или потоков) из многоканального или многокомпонентного источника данных.

    Demuxer выполняет следующие основные функции:
        * Разбор данных: Demuxer разбирает входные данные и определяет, какие компоненты данных
            (например, аудио, видео, текстовые данные) содержатся в исходном потоке.

        * Извлечение потоков: После разбора данных Demuxer извлекает отдельные потоки данных для каждой компоненты.
            Например, в случае видеофайла Demuxer извлечет видеопоток и аудио-поток.

        * Передача потоков декодерам: Эти извлеченные потоки данных затем передаются соответствующим декодерам (например, видео-декодерам и аудио-декодерам),
            которые декодируют данные и делают их доступными для воспроизведения или дальнейшей обработки.
*/

export class VideoDemuxer implements IVideoDemuxer {
    private source: IMP4BoxFile;
    private videoTrack: MP4VideoTrack | null = null;
    private audioTrack: MP4AudioTrack | null = null;

    /**
     * Создает экземпляр класса VideoDemuxer и инициализирует его.
     *
     * @param {ArrayBuffer} buffer - ArrayBuffer, содержащий данные MP4-файла.
     */
    constructor(buffer: ArrayBuffer) {
        this.source = new MP4BoxFile(buffer);

        this.initialize();
    }

    /**
     * Инициализирует demuxer, получая информацию о видео- и аудио-треках.
     * Вызывается в конструкторе.
     */
    initialize() {
        let info = this.source.getFileInfo();

        this.videoTrack = info.videoTracks[0];
        this.audioTrack = info.audioTracks[0];
    }

    /**
     * Получает информацию о видео-треке.
     *
     * @returns {VideoTrackInfo} Информация о видео-треке, такая как длительность, частота кадров, кодек и прочее.
     */
    getVideoTrackInfo(): VideoTrackInfo {
        const { duration, timescale, codec, nb_samples, track_width, track_height } = this.videoTrack;

        const durationInMilliseconds = (duration / timescale) * 1000;
        const framerate = Math.round(1000 / (durationInMilliseconds / nb_samples));

        return {
            duration,
            durationInMilliseconds,
            framerate,
            timescale,
            codec,
            extradata: this.getVideoDescription(this.videoTrack),
            totalSamples: nb_samples,
            originalWidth: track_width,
            originalHeight: track_height,
        };
    }

    /**
     * Освобождает память, выделенную для использованных samples видео.
     */
    deleteUsedVideoSamples() {
        this.source.releaseMemoryUpToSample(this.videoTrack.id, this.videoTrack.nb_samples);
    }

    /**
     * Начинает демультиплексирование видео-трека и передает данные через функцию обратного вызова.
     *
     * @param {DemultiplexCallback} cb - Функция обратного вызова для получения данных samples видео.
     */
    demultiplex(cb: DemultiplexCallback) {
        this.source.start(this.videoTrack, cb);
    }

    /**
     * Внутренний метод для получения заголовка видео из трека.
     *
     * @param {MP4VideoTrack} videoTrack - Видео-трек для извлечения заголовка.
     * @returns {Uint8Array} Заголовок видео.
     * @throws {Error} Если не найден avcC, hvcC, vpcC или av1C box.
     * @private
     */
    private getVideoDescription(videoTrack: MP4VideoTrack): Uint8Array {
        const trak = this.source.getTrackById(videoTrack.id);

        for (const entry of trak.mdia.minf.stbl.stsd.entries) {
            const box = entry.avcC || entry.hvcC || entry.vpcC || entry.av1C;

            if (box) {
                const stream = new mp4box.DataStream(undefined, 0, mp4box.DataStream.BIG_ENDIAN);
                box.write(stream);

                return new Uint8Array(stream.buffer, 8);
            }
        }

        throw new Error('avcC, hvcC, vpcC, or av1C box not found');
    }
}
