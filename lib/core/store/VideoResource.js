import { VideoTrackDecoder } from '../../core/decoder';
import { EventEmitter } from '../../core/emitter';
/*
    Statuses: 'pending' | 'initialized' | 'preview-already' | 'completed' | 'rejected'
*/
export class VideoResource {
    /**
     * Создает экземпляр класса VideoResource для обработки видео.
     *
     * @param {ArrayBuffer} videoBuffer - ArrayBuffer, содержащий данные видео.
     */
    constructor(videoBuffer) {
        this.frames = [];
        this.emitter = new EventEmitter();
        this.decoder = new VideoTrackDecoder({ outputFramesSize: 50 });
        this.decoder.onFrames(this.onFrames.bind(this));
        this.process(videoBuffer);
    }
    /**
     * Обрабатывает видео, выполняя инициализацию и запускает процесс декодирования данных.
     *
     * @param {ArrayBuffer} videoBuffer - ArrayBuffer с данными видео.
     */
    async process(videoBuffer) {
        await this.initialize(videoBuffer);
        this.decoder.flush();
    }
    /**
     * Инициализирует обработку видео с использованием видео-декодера.
     *
     * @param {ArrayBuffer} videoBuffer - ArrayBuffer с данными видео.
     */
    async initialize(videoBuffer) {
        this.info = await this.decoder.initializeWithBuffer(videoBuffer);
        this.emitter.emit('video-initialized', this.info);
    }
    /**
     * Обработчик события получения обработанных кадров видео.
     *
     * @param {SendedFrames} framesData - Данные об обработанных кадрах видео.
     */
    onFrames({ done, value }) {
        if (done) {
            this.emitter.emit('process-completed');
            return;
        }
        if (this.previewFrame == null) {
            this.previewFrame = value[0].image;
            this.emitter.emit('preview-already', this.previewFrame);
        }
        this.frames.push(...value);
    }
}
