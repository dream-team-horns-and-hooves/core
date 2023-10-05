import { Store } from '../../core/store';
/**
 * Класс VideoFileController отвечает за управление видеофайлами и их отображением.
 */
export declare class VideoFileController {
    private store;
    private $parent;
    private element;
    private id;
    private video;
    /**
     * Создает экземпляр класса VideoFileController.
     *
     * @param {Store} store - Экземпляр класса Store для управления видеофайлами.
     */
    constructor(store: Store);
    /**
     * Добавляет видеофайл в хранилище и отображает его.
     *
     * @param {ArrayBuffer} videoBuffer - ArrayBuffer с данными видеофайла.
     */
    add(videoBuffer: ArrayBuffer): void;
    /**
     * Выполняет действия после добавления видеофайла в хранилище.
     * В данном методе происходит отображение видео и регистрация обработчиков событий.
     * Метод вызывается после добавления видеофайла в хранилище.
     * @private
     */
    private afterAddVideoBufferToStorage;
    /**
     * Регистрирует обработчики событий видеофайла, такие как инициализация видео, отображение превью и завершение обработки.
     * @private
     */
    private registerEventListeners;
}
