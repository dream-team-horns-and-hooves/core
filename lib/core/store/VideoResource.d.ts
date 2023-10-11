import { MediaDecoder } from '../media/MediaDecoder';
export declare class VideoResource {
    mediaProcessor: MediaDecoder;
    /**
     * Создает экземпляр класса VideoResource для обработки видео.
     *
     * @param {ArrayBuffer} videoBuffer - ArrayBuffer, содержащий данные видео.
     */
    constructor(videoBuffer: ArrayBuffer);
    private process;
}
