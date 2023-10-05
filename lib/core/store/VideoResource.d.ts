import { EventEmitter } from '../../core/emitter';
import type { DecodedVideoFrame } from '@/core/types/decoder';
import type { VideoTrackInfo } from '@/core/types/demuxer';
type Events = {
    'video-initialized': VideoTrackInfo;
    'preview-already': DecodedVideoFrame['image'];
    'process-completed': void;
};
export declare class VideoResource {
    private decoder;
    emitter: EventEmitter<Events>;
    info: VideoTrackInfo;
    previewFrame: DecodedVideoFrame['image'] | null;
    frames: DecodedVideoFrame[];
    /**
     * Создает экземпляр класса VideoResource для обработки видео.
     *
     * @param {ArrayBuffer} videoBuffer - ArrayBuffer, содержащий данные видео.
     */
    constructor(videoBuffer: ArrayBuffer);
    /**
     * Обрабатывает видео, выполняя инициализацию и запускает процесс декодирования данных.
     *
     * @param {ArrayBuffer} videoBuffer - ArrayBuffer с данными видео.
     */
    private process;
    /**
     * Инициализирует обработку видео с использованием видео-декодера.
     *
     * @param {ArrayBuffer} videoBuffer - ArrayBuffer с данными видео.
     */
    private initialize;
    /**
     * Обработчик события получения обработанных кадров видео.
     *
     * @param {SendedFrames} framesData - Данные об обработанных кадрах видео.
     */
    private onFrames;
}
export {};
