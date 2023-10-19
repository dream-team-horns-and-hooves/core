const WorkerEvent = {
    INITIALIZATION: 'INITIALIZATION',
    ADD_VIDEO: 'ADD_VIDEO',
    ADD_IMAGE: 'ADD_IMAGE',
    APPLY_FILTER_TO_VIDEO: 'APPLY_FILTER_TO_VIDEO',
    PLAY: 'PLAY',
    PAUSE: 'PAUSE',
    GET_PREVIEW_FRAME_FROM_SELECTED_VIDEO: 'GET_PREVIEW_FRAME_FROM_SELECTED_VIDEO',
    EXPORT: 'EXPORT',
} as const;

export type Quality = '1080р' | '720р' | '480р';

export type Filters = 'grayscale';

export type WorkerEventTypes = keyof typeof WorkerEvent;

/*
    Интерфейс общего события
*/
interface CustomEvent<E extends string, P = unknown> {
    type: E;
    payload: P;
}

/*
    События To Worker
*/

/**/
interface InitializationEventPayload {
    canvas: OffscreenCanvas;
}

export type InitializationEvent = CustomEvent<(typeof WorkerEvent)['INITIALIZATION'], InitializationEventPayload>;

/**/
interface AddVideoEventPayload {
    buffer: ArrayBuffer;
}

export type AddVideoEvent = CustomEvent<(typeof WorkerEvent)['ADD_VIDEO'], AddVideoEventPayload>;

/**/
interface AddImageEventPayload {
    blob: Blob;
}

export type AddImageEvent = CustomEvent<(typeof WorkerEvent)['ADD_IMAGE'], AddImageEventPayload>;

/**/
export type PlayEvent = CustomEvent<(typeof WorkerEvent)['PLAY']>;

/**/
export type PauseEvent = CustomEvent<(typeof WorkerEvent)['PAUSE']>;

/**/
interface ExportEventPayload {
    quality: Quality;
}

export type ExportEvent = CustomEvent<(typeof WorkerEvent)['EXPORT'], ExportEventPayload>;

/**/
export interface PreviewEventPayload {
    videoId: number;
    timestamp: number;
}

export type PreviewEvent = CustomEvent<
    (typeof WorkerEvent)['GET_PREVIEW_FRAME_FROM_SELECTED_VIDEO'],
    PreviewEventPayload
>;

/**/
export interface FilterEventPayload {
    videoId: number;
    filter: Filters;
}

export type FilterEvent = CustomEvent<(typeof WorkerEvent)['APPLY_FILTER_TO_VIDEO'], FilterEventPayload>;

/**/
export type WorkerEvents =
    | InitializationEvent
    | AddVideoEvent
    | AddImageEvent
    | PlayEvent
    | PauseEvent
    | PreviewEvent
    | FilterEvent
    | ExportEvent;

/*
    События To Client
*/

const ClientEvent = {
    RENDER_VIDEO_FRAGMENT: 'RENDER_VIDEO_FRAGMENT',
} as const;

export type ClientEventTypes = keyof typeof ClientEvent;

interface RenderVideoFragmentEventPayload {
    id: number;
    duration: number;
    timescale: number;
    start: number;
}

export type RenderVideoFragmentEvent = CustomEvent<
    (typeof ClientEvent)['RENDER_VIDEO_FRAGMENT'],
    RenderVideoFragmentEventPayload
>;

export type ClientEvents = RenderVideoFragmentEvent;
