import type {
    WorkerEventTypes,
    ClientEventTypes,
    ClientEvents,
    RenderVideoFragmentEvent,
    Quality,
    PreviewEventPayload,
    FilterEventPayload,
} from './types';

type ClientCallback<T> = (payload: T) => void;

export class MultimediaController {
    private worker: Worker;
    private callbacks: Map<ClientEventTypes, ClientCallback<unknown>> = new Map();

    private initialized: boolean = false;

    constructor() {
        this.worker = new Worker(new URL('../../core/engine/worker.ts', import.meta.url));

        this.worker.onmessage = (event: MessageEvent<ClientEvents>) => {
            const { type, payload } = event.data;

            if (this.callbacks.has(type)) {
                const cb = this.callbacks.get(type);
                cb(payload);
            }
        };
    }

    private sendMessageToWorker<T>(type: WorkerEventTypes, data: T = null, transferableObjects?: Transferable[]) {
        if (this.initialized) {
            this.worker.postMessage({ type, payload: data }, transferableObjects);
        }
    }

    /*
        События
    */

    public initialization(offscreenCanvas: OffscreenCanvas) {
        this.initialized = true;
        this.sendMessageToWorker('INITIALIZATION', { canvas: offscreenCanvas }, [offscreenCanvas]);
    }

    public play() {
        this.sendMessageToWorker('PLAY');
    }

    public pause() {
        this.sendMessageToWorker('PAUSE');
    }

    public preview(data: PreviewEventPayload) {
        this.sendMessageToWorker('GET_PREVIEW_FRAME_FROM_SELECTED_VIDEO', data);
    }

    public applyFilter(data: FilterEventPayload) {
        this.sendMessageToWorker('APPLY_FILTER_TO_VIDEO', data);
    }

    public addVideo(videoBuffer: ArrayBuffer) {
        this.sendMessageToWorker('ADD_VIDEO', { buffer: videoBuffer });
    }

    public addImage(imageBlob: Blob) {
        this.sendMessageToWorker('ADD_IMAGE', { blob: imageBlob });
    }

    public export(quality: Quality = '720р') {
        this.sendMessageToWorker('ADD_IMAGE', { quality });
    }

    /*
        Подписки
    */

    onRenderVideoSegment(cb: ClientCallback<RenderVideoFragmentEvent['payload']>) {
        this.callbacks.set('RENDER_VIDEO_FRAGMENT', cb);
    }
}
