import { Filters, ImagePosition } from '@/core/multimedia-controller/types';

export class PreviewCanvas {
    private canvas: OffscreenCanvas;
    private ctx: OffscreenCanvasRenderingContext2D;

    private width: number;
    private height: number;

    constructor() {}

    linkTo(canvas: OffscreenCanvas) {
        this.canvas = canvas;
        this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });

        this.width = this.canvas.width;
        this.height = this.canvas.height;
    }

    draw(
        frame: VideoFrame | ImageBitmap,
        images: Array<{ position: ImagePosition; image: ImageBitmap }> = [],
        filter: Filters,
    ) {
        this.clear();
        // const { width, height, x, y } = this.video.prepare(this.w, this.h);
        // this.ctx.drawImage(frame, x, y, width, height);
        this.ctx.drawImage(frame, 0, 0, this.width, this.height);

        images.forEach(segment => this.drawImage(segment));

        if (filter === 'grayscale') {
            const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
            const data = imageData.data;

            for (let i = 0; i < data.length; i += 4) {
                const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
                data[i] = brightness;
                data[i + 1] = brightness;
                data[i + 2] = brightness;
            }

            this.ctx.putImageData(imageData, 0, 0);
        }
    }

    clear() {
        this.ctx.clearRect(0, 0, this.width, this.height);
    }

    drawImage({ position, image }: { position: ImagePosition; image: ImageBitmap }) {
        const { width, height } = image;

        switch (position) {
            case 'top':
                this.ctx.drawImage(image, 0, 0, width, height);
                break;
            case 'right':
                this.ctx.drawImage(image, this.width - width, 0, width, height);
                break;
            case 'bottom':
                this.ctx.drawImage(image, 0, this.height - height, width, height);
                break;
            case 'left':
                this.ctx.drawImage(image, 0, 0, width, height);
                break;
            case 'center':
                this.ctx.drawImage(image, (this.width - width) / 2, (this.height - height) / 2, width, height);
                break;
            default: {
                return;
            }
        }
    }

    calculateCenter(fw: number, fh: number, cw: number, ch: number) {
        let newWidth, newHeight;

        if (fw / cw > fh / ch) {
            newWidth = cw;
            newHeight = (fh / fw) * cw;
        } else {
            newWidth = (fw / fh) * ch;
            newHeight = ch;
        }

        const x = (cw - newWidth) / 2;
        const y = (ch - newHeight) / 2;

        return { x, y };
    }
}
