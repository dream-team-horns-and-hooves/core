import { VideoStorageUnit } from './VideoStorageUnit';

function generateUniqueId() {
    return {
        now() {
            return Date.now();
        },
        random() {
            return Math.floor(Math.random() * 1_000_000);
        },
    };
}

const uniqueId = generateUniqueId();

export class Storage {
    videoInstances: Map<number, VideoStorageUnit> = new Map();

    constructor() {}

    async addVideoToStorage(buffer: ArrayBuffer) {
        const unit = new VideoStorageUnit(buffer);

        const baseInfo = await unit.setup();
        const id = uniqueId.random();

        this.videoInstances.set(id, unit);

        return { id, ...baseInfo };
    }

    // async addImageToStorage() {}

    getVideoInstanceById(id: number) {
        return this.videoInstances.get(id);
    }
}
