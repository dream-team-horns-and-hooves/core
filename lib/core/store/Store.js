import { VideoStorageUnits } from './VideoStorageUnits';
/*
    TODO: make decorator
*/
export function singleton(constructor) {
    let instance;
    return class {
        constructor(...args) {
            if (instance) {
                console.error('You cannot instantiate a singleton twice!');
                return instance;
            }
            instance = new constructor(...args);
            return instance;
        }
    };
}
export class Store {
    constructor() {
        if (Store.instance) {
            return Store.instance;
        }
        this.videoStorage = new VideoStorageUnits();
        Store.instance = this;
    }
    static getInstance() {
        if (Store.instance == null) {
            Store.instance = new Store();
        }
        return Store.instance;
    }
}
Store.instance = null;
