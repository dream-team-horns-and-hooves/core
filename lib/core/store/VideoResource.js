import { MediaDecoder } from '../media/MediaDecoder';
export class VideoResource {
    /**
     * Создает экземпляр класса VideoResource для обработки видео.
     *
     * @param {ArrayBuffer} videoBuffer - ArrayBuffer, содержащий данные видео.
     */
    constructor(videoBuffer) {
        this.mediaProcessor = new MediaDecoder({
            target: videoBuffer,
        });
        this.process();
    }
    async process() {
        const info = await this.mediaProcessor.getMediaInfo();
        console.log('info', info);
        this.mediaProcessor.onReadyAudioFrames(result => console.log('audio', result));
        this.mediaProcessor.onReadyVideoFrames(result => console.log('video', result));
        this.mediaProcessor.processMedia();
    }
}
