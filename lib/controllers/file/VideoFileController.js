import { VideoBlock } from '../../modules/video';
/**
 * Класс VideoFileController отвечает за управление видеофайлами и их отображением.
 */
export class VideoFileController {
    /**
     * Создает экземпляр класса VideoFileController.
     *
     * @param {Store} store - Экземпляр класса Store для управления видеофайлами.
     */
    constructor(store) {
        this.store = store;
        this.element = new VideoBlock();
        this.$parent = document.querySelector('.timelines__children');
    }
    /**
     * Добавляет видеофайл в хранилище и отображает его.
     *
     * @param {ArrayBuffer} videoBuffer - ArrayBuffer с данными видеофайла.
     */
    add(videoBuffer) {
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
    afterAddVideoBufferToStorage() {
        this.element.mount(this.$parent);
        this.registerEventListeners();
    }
    /**
     * Регистрирует обработчики событий видеофайла, такие как инициализация видео, отображение превью и завершение обработки.
     * @private
     */
    registerEventListeners() {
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
