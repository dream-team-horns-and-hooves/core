export class PreviewCanvas {
    private canvas: OffscreenCanvas;
    private ctx: OffscreenCanvasRenderingContext2D;

    private width: number;
    private height: number;

    constructor() {}

    linkTo(canvas: OffscreenCanvas) {
        this.canvas = canvas;
        this.ctx = this.canvas.getContext('2d');

        this.width = this.canvas.width;
        this.height = this.canvas.height;
    }

    draw(frame: VideoFrame) {
        // const { width, height, x, y } = this.video.prepare(this.w, this.h);
        // this.ctx.drawImage(frame, x, y, width, height);
        this.ctx.drawImage(frame, 0, 0, this.width, this.height);
    }

    drawImage(image: ImageBitmap) {
        console.log(image);
        this.ctx.drawImage(image, 0, 0, image.width, image.height);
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
