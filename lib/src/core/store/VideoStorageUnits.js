import { VideoResource } from './VideoResource';
import { generateUUID } from '../../libs/generateUUID';
/**
 * Класс VideoStorageUnits представляет хранилище обработанных видео.
 */
export class VideoStorageUnits {
    constructor() {
        this.videos = new Map();
    }
    /**
     * Добавляет обработанное в хранилище на основе переданного буфера данных.
     *
     * @param {ArrayBuffer} buffer - ArrayBuffer с данными видео.
     * @returns {VideoStorageUnit} Объект, содержащий идентификатор и само обработанное видео.
     */
    addVideoToStorage(buffer) {
        const videoResource = new VideoResource(buffer);
        const videoId = generateUUID();
        this.videos.set(videoId, videoResource);
        return {
            id: videoId,
            video: videoResource,
        };
    }
    /**
     * Удаляет обработанное видео из хранилища по его идентификатору.
     *
     * @param {VideoId} id - Идентификатор видео для удаления.
     */
    removeVideoFromStorage(id) {
        this.videos.delete(id);
    }
}
