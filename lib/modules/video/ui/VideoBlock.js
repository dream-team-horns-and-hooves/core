function createElement(template) {
    const newElement = document.createElement('div');
    newElement.innerHTML = template;
    return newElement.firstElementChild;
}
class Preview {
    constructor() {
        this.element = this.createMainNode();
    }
    mount(where) {
        where.append(this.element);
    }
    createMainNode() {
        const el = document.createElement('div');
        el.classList.add('video-block__preview');
        return el;
    }
    addImageAsBitmap(img) {
        const image = document.createElement('img');
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        image.src = canvas.toDataURL();
        this.element.append(image);
    }
}
export class VideoBlock {
    constructor() {
        this.element = this.createMainNode();
    }
    mount(where) {
        where.append(this.element);
        this.appendStatus();
    }
    createMainNode() {
        const el = document.createElement('div');
        el.classList.add('video-block');
        return el;
    }
    showInfo(info) {
        const { durationInMilliseconds, framerate, totalSamples } = info;
        const infoNode = createElement(`
            <div class="video-block__info">
                <div>Duration: ${(durationInMilliseconds / 1000).toFixed(2)}s</div>
                <div>Framerate: ${framerate}</div>
                <div>Number of frames: ${totalSamples}</div>
            <div>`);
        this.element.append(infoNode);
        this.appendPreview();
    }
    appendStatus() {
        const statusNode = createElement(`
            <div class="video-block__status">Frame loading status: pending</div>
        `);
        this.element.append(statusNode);
    }
    changeStatus() {
        const statusNode = this.element.querySelector('.video-block__status');
        statusNode.innerHTML = 'Frame loading status: complete';
    }
    appendPreview() {
        this.preview = new Preview();
        this.preview.mount(this.element);
    }
    showPreview(img) {
        this.preview.addImageAsBitmap(img);
    }
}
