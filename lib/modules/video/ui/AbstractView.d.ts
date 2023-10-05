export declare abstract class AbstractView {
    /** @type {HTMLElement|null} Элемент представления */
    private _element;
    constructor();
    /**
     * Геттер для получения элемента
     * @returns {HTMLElement} Элемент представления
     */
    get element(): Element;
    /**
     * Геттер для получения разметки элемента
     * @abstract
     * @returns {string} Разметка элемента в виде строки
     */
    get template(): string;
    /** Метод для перерисовки элемента */
    private rerenderElement;
    /** Метод для удаления элемента */
    removeElement(): void;
}
