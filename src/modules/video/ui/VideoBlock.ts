import { VideoTrackInfo } from 'src/core/types/demuxer';

function createElement(template: string): Element {
    const newElement = document.createElement('div');
    newElement.innerHTML = template;

    return newElement.firstElementChild;
}

class Preview {
    private element: Element;

    constructor() {
        this.element = this.createMainNode();
    }

    mount(where: Element) {
        where.append(this.element);
    }

    private createMainNode() {
        const el = document.createElement('div');
        el.classList.add('video-block__preview');

        return el;
    }

    addImageAsBitmap(img: ImageBitmap) {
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
    private element: Element;
    private preview: Preview;

    constructor() {
        this.element = this.createMainNode();
    }

    mount(where: HTMLElement) {
        where.append(this.element);

        this.appendStatus();
    }

    private createMainNode() {
        const el = document.createElement('div');
        el.classList.add('video-block');

        return el;
    }

    showInfo(info: VideoTrackInfo) {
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

    private appendStatus() {
        const statusNode = createElement(`
            <div class="video-block__status">Frame loading status: pending</div>
        `);

        this.element.append(statusNode);
    }

    changeStatus() {
        const statusNode = this.element.querySelector('.video-block__status');
        statusNode.innerHTML = 'Frame loading status: complete';
    }

    private appendPreview() {
        this.preview = new Preview();
        this.preview.mount(this.element);
    }

    showPreview(img: ImageBitmap) {
        this.preview.addImageAsBitmap(img);
    }
}
