/**
 * Функция для создания элемента на основе разметки
 * @param {string} template Разметка в виде строки
 * @returns {HTMLElement} Созданный элемент
 */
function createElement(template) {
    const newElement = document.createElement('div');
    newElement.innerHTML = template;
    return newElement.firstElementChild;
}
export class AbstractView {
    constructor() {
        /** @type {HTMLElement|null} Элемент представления */
        this._element = null;
        if (new.target === AbstractView) {
            throw new Error("Can't instantiate AbstractView, only concrete one.");
        }
    }
    /**
     * Геттер для получения элемента
     * @returns {HTMLElement} Элемент представления
     */
    get element() {
        if (this._element == null) {
            this._element = createElement(this.template);
        }
        return this._element;
    }
    /**
     * Геттер для получения разметки элемента
     * @abstract
     * @returns {string} Разметка элемента в виде строки
     */
    get template() {
        throw new Error('Abstract method not implemented: get template');
    }
    /** Метод для перерисовки элемента */
    rerenderElement() {
        const prevElement = this.element;
        const parent = prevElement.parentElement;
        this.removeElement();
        const newElement = this.element;
        parent.replaceChild(newElement, prevElement);
    }
    /** Метод для удаления элемента */
    removeElement() {
        this._element = null;
    }
}
