import { readVideoFileAsBuffer } from '../../../libs/readVideoFileAsBuffer';
/**
 * FileLoader
 *
 */
export class FileLoader {
    constructor() {
        this.ready = false;
    }
    async getData(event) {
        try {
            this.file = event.target.files[0];
            this.ready = true;
        }
        catch (e) {
            console.log(e);
        }
    }
    async load() {
        if (this.ready) {
            return await readVideoFileAsBuffer(this.file);
        }
        console.warn('FileLoader is not ready');
    }
}
