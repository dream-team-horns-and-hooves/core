import { Store } from '../../core/store';
import { VideoFileController } from './VideoFileController';
const supportedFileTypes = {
    videoMp4: 'video/mp4',
};
export class FileController {
    constructor() {
        this.store = Store.getInstance();
    }
    async addFile(file) {
        try {
            const fileBuffer = await FileController.readFileAsBuffer(file);
            // if (file.type === supportedFileTypes.videoMp4) {
            const videoFileController = new VideoFileController(this.store);
            videoFileController.add(fileBuffer);
            // }
        }
        catch (e) {
            console.log(e);
        }
    }
    static readFileAsBuffer(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = event => {
                const result = event.target?.result;
                resolve(result);
            };
            reader.onerror = event => {
                reject(event.target?.error);
            };
            reader.readAsArrayBuffer(file);
        });
    }
}
