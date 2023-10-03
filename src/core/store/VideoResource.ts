import { VideoTrackDecoder } from '@/core/decoder';
import { EventEmitter } from '@/core/emitter';

import type { DecodedVideoFrame, SendedFrames } from '@/core/types/decoder';
import type { VideoTrackInfo } from '@/core/types/demuxer';

type Events = {
    /*
        Событие инициализации видео. На этом этапе мы можем получать полную информацию о видео.
        Так же инициализируется VideoDecoder.
    */
    'video-initialized': VideoTrackInfo;
    /*
        Событие срабатывает, когда готов Preview Frame
    */
    'preview-already': DecodedVideoFrame['image'];
    /*
        Событие завершения обработки видео. На этом этапе готовы все видео-кадры
    */
    'process-completed': void; //
};

/*
    Statuses: 'pending' | 'initialized' | 'preview-already' | 'completed' | 'rejected'
*/
export class VideoResource {
    private decoder: VideoTrackDecoder;

    emitter: EventEmitter<Events>;

    info: VideoTrackInfo;
    previewFrame: DecodedVideoFrame['image'] | null;
    frames: DecodedVideoFrame[] = [];

    /**
     * Создает экземпляр класса VideoResource для обработки видео.
     *
     * @param {ArrayBuffer} videoBuffer - ArrayBuffer, содержащий данные видео.
     */
    constructor(videoBuffer: ArrayBuffer) {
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
    private async process(videoBuffer: ArrayBuffer) {
        await this.initialize(videoBuffer);
        this.decoder.flush();
    }

    /**
     * Инициализирует обработку видео с использованием видео-декодера.
     *
     * @param {ArrayBuffer} videoBuffer - ArrayBuffer с данными видео.
     */
    private async initialize(videoBuffer: ArrayBuffer) {
        this.info = await this.decoder.initializeWithBuffer(videoBuffer);
        this.emitter.emit('video-initialized', this.info);
    }

    /**
     * Обработчик события получения обработанных кадров видео.
     *
     * @param {SendedFrames} framesData - Данные об обработанных кадрах видео.
     */
    private onFrames({ done, value }: SendedFrames) {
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
