import { VideoTrackInfo } from 'src/core/types/demuxer';
export declare class VideoBlock {
    private element;
    private preview;
    constructor();
    mount(where: HTMLElement): void;
    private createMainNode;
    showInfo(info: VideoTrackInfo): void;
    private appendStatus;
    changeStatus(): void;
    private appendPreview;
    showPreview(img: ImageBitmap): void;
}
