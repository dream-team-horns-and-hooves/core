import { VideoResource } from './VideoResource';
type VideoId = string;
interface VideoStorageUnit {
    id: VideoId;
    video: VideoResource;
}
/**
 * Класс VideoStorageUnits представляет хранилище обработанных видео.
 */
export declare class VideoStorageUnits {
    videos: Map<VideoId, VideoResource>;
    constructor();
    /**
     * Добавляет обработанное в хранилище на основе переданного буфера данных.
     *
     * @param {ArrayBuffer} buffer - ArrayBuffer с данными видео.
     * @returns {VideoStorageUnit} Объект, содержащий идентификатор и само обработанное видео.
     */
    addVideoToStorage(buffer: ArrayBuffer): VideoStorageUnit;
    /**
     * Удаляет обработанное видео из хранилища по его идентификатору.
     *
     * @param {VideoId} id - Идентификатор видео для удаления.
     */
    removeVideoFromStorage(id: VideoId): void;
}
export {};
