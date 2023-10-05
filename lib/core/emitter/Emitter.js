export class EventEmitter {
    constructor() {
        this.listeners = new Map();
    }
    on(event, listener) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, new Set());
        }
        const found = this.listeners.get(event);
        if (found) {
            found.add(listener);
        }
        return () => {
            const exists = this.listeners.get(event);
            if (exists) {
                exists.delete(listener);
            }
        };
    }
    once(event, listener) {
        const unsubscribe = this.on(event, value => {
            listener(value);
            unsubscribe();
        });
        return unsubscribe;
    }
    emit(event, value) {
        const listeners = this.listeners.get(event);
        if (listeners) {
            listeners.forEach(fn => fn(value));
        }
    }
    emitCallback(event) {
        return value => this.emit(event, value);
    }
    off(event) {
        this.listeners.delete(event);
    }
}
