import { VideoBlock } from '../../modules/video';
import { Store } from '../../core/store';
import type { VideoResource } from '../../core/store/VideoResource';

/**
 * Класс VideoFileController отвечает за управление видеофайлами и их отображением.
 */
export class VideoFileController {
    private store: Store;

    private $parent: HTMLElement;
    private element: VideoBlock;

    private id: string;
    private video: VideoResource;

    /**
     * Создает экземпляр класса VideoFileController.
     *
     * @param {Store} store - Экземпляр класса Store для управления видеофайлами.
     */
    constructor(store: Store) {
        this.store = store;

        this.element = new VideoBlock();

        this.$parent = document.querySelector('.timelines__children');
    }

    /**
     * Добавляет видеофайл в хранилище и отображает его.
     *
     * @param {ArrayBuffer} videoBuffer - ArrayBuffer с данными видеофайла.
     */
    add(videoBuffer: ArrayBuffer) {
        const videoUnit = this.store.videoStorage.addVideoToStorage(videoBuffer);

        this.id = videoUnit.id;
        this.video = videoUnit.video;

        this.afterAddVideoBufferToStorage();
    }

    /**
     * Выполняет действия после добавления видеофайла в хранилище.
     * В данном методе происходит отображение видео и регистрация обработчиков событий.
     * Метод вызывается после добавления видеофайла в хранилище.
     * @private
     */
    private afterAddVideoBufferToStorage() {
        this.element.mount(this.$parent);
        this.registerEventListeners();
    }

    /**
     * Регистрирует обработчики событий видеофайла, такие как инициализация видео, отображение превью и завершение обработки.
     * @private
     */
    private registerEventListeners() {
        // this.video.emitter.on('video-initialized', info => {
        //     this.element.showInfo(info);
        // });

        // this.video.emitter.on('preview-already', preview => {
        //     this.element.showPreview(preview);
        // });

        // this.video.emitter.on('process-completed', () => {
        //     this.element.changeStatus();
        // });
    }
}
