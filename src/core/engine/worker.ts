import { Engine } from './Engine';

import { PreviewCanvas } from './Canvas';
import { Storage } from './Storage';

import { VideoSegments } from './Segments/video';
import { ImageSegments } from './Segments/images';

import { Builder } from '../export';

import type { WorkerEvents } from '../multimedia-controller/types';

const previewCanvas = new PreviewCanvas();
const videoSegments = new VideoSegments();
const imageSegments = new ImageSegments();

const storage = new Storage();

const builder = new Builder();

const engine = new Engine({
    canvas: previewCanvas,
    storage: storage,
    videoSegments: videoSegments,
    imageSegments: imageSegments,
});

self.onmessage = async function (event: MessageEvent<WorkerEvents>) {
    const { type, payload } = event.data;

    switch (type) {
        case 'INITIALIZATION': {
            console.log('INITIALIZATION');
            previewCanvas.linkTo(payload.canvas);
            break;
        }
        case 'ADD_VIDEO': {
            console.log('ADD_VIDEO', payload);

            const baseInfo = await storage.addVideoToStorage(payload.buffer);
            const segmentInfoForRender = videoSegments.setSegment(baseInfo);

            engine.resetRender();

            self.postMessage({ type: 'RENDER_VIDEO_FRAGMENT', payload: segmentInfoForRender });
            break;
        }
        case 'ADD_IMAGE': {
            console.log('ADD_IMAGE', payload);
            const imageId = await imageSegments.add({ ...payload, position: 'center' });
            engine.renderWithSavedPreview();
            self.postMessage({ type: 'RENDER_IMAGE_FRAGMENT', payload: { id: imageId } });
            break;
        }
        case 'CHANGE_IMAGE_POSITION': {
            console.log('CHANGE_IMAGE_POSITION', payload);
            engine.updatePositionImageOnCanvas(payload.imageId, payload.position);
            engine.renderWithSavedPreview();
            break;
        }
        case 'PLAY': {
            console.log('PLAY', payload);
            engine.iWantToRender();
            break;
        }
        case 'PAUSE': {
            console.log('PAUSE', payload);
            engine.iWantToPauseRender();
            break;
        }
        case 'SWITCH_VISIBILITY_STATE': {
            console.log('SWITCH_VISIBILITY_STATE', payload);
            videoSegments.switchVisibility(payload.videoId);

            const order = videoSegments.getOrder();

            engine.resetRender();

            if (order.length > 0) {
                engine.renderFirstFrame(order[0]);
            }

            if (order.length === 0) {
                engine.idle();
            }

            const times = order.map((videoId: number) => {
                const segment = videoSegments.getItemById(videoId);
                return [videoId, segment.start];
            });

            self.postMessage({ type: 'RECALCULATE_TIME', payload: { times } });
            break;
        }
        case 'APPLY_FILTER_TO_VIDEO': {
            console.log('APPLY_FILTER_TO_VIDEO', payload);
            if (payload.videoId == null) return;
            engine.applyFilter(payload.videoId, payload.filter);
            break;
        }
        case 'GET_PREVIEW_FRAME_FROM_SELECTED_VIDEO': {
            console.log('GET_PREVIEW_FRAME_FROM_SELECTED_VIDEO', payload);
            engine.renderPreview(payload.videoId, payload.timestamp);
            break;
        }
        case 'EXPORT': {
            console.log('EXPORT', payload);
            // engine.resetRender();

            builder.init(videoSegments, imageSegments, storage);

            const result: ArrayBuffer = await builder.start();

            self.postMessage({
                type: 'FINISH',
                payload: {
                    buffer: result,
                },
            });
            break;
        }
        default:
            break;
    }
};
