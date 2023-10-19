import { Engine } from './Engine';

import { PreviewCanvas } from './Canvas';
import { Storage } from './Storage';
import { VideoSegments } from './Segments/video';

import type { WorkerEvents } from '../multimedia-controller/types';

// self.postMessage({ type: 'rabbit', payload: { a: 1000 } });

const previewCanvas = new PreviewCanvas();
const videoSegments = new VideoSegments();
const storage = new Storage();

const engine = new Engine({
    canvas: previewCanvas,
    storage: storage,
    videoSegments: videoSegments,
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

            /*
                TODO: только 
            */

            if (videoSegments.size() === 1) {
                engine.renderPreview(segmentInfoForRender.id, 0);
            }

            self.postMessage({ type: 'RENDER_VIDEO_FRAGMENT', payload: segmentInfoForRender });
            break;
        }
        case 'ADD_IMAGE': {
            console.log('ADD_IMAGE', payload);
            break;
        }
        case 'PLAY': {
            console.log('PLAY', payload);
            break;
        }
        case 'PAUSE': {
            console.log('PAUSE', payload);
            break;
        }
        case 'APPLY_FILTER_TO_VIDEO': {
            console.log('APPLY_FILTER_TO_VIDEO', payload);
            break;
        }
        case 'GET_PREVIEW_FRAME_FROM_SELECTED_VIDEO': {
            console.log('GET_PREVIEW_FRAME_FROM_SELECTED_VIDEO', payload);
            engine.renderPreview(payload.videoId, payload.timestamp);
            break;
        }
        case 'EXPORT': {
            console.log('EXPORT', payload);
            break;
        }
        default:
            break;
    }
};
