type Unsubscribe = () => void;
type Listener<V> = (value: V) => any;
interface Emitter<Events, Key extends keyof Events = keyof Events> {
    on<K extends Key = Key>(event: K, listener: Listener<Events[K]>): Unsubscribe;
    once<K extends Key>(event: K, listener: Listener<Events[K]>): Unsubscribe;
    emit<K extends Key = Key>(event: K, value: Events[K]): void;
    emitCallback<K extends Key = Key>(event: K): (value: Events[K]) => void;
    off(event: Key): void;
}
export declare class EventEmitter<Events, Key extends keyof Events = keyof Events> implements Emitter<Events, Key> {
    private listeners;
    on<K extends Key = Key>(event: K, listener: Listener<Events[K]>): Unsubscribe;
    once<K extends Key>(event: K, listener: Listener<Events[K]>): Unsubscribe;
    emit<K extends Key = Key>(event: K, value?: Events[K]): void;
    emitCallback<K extends Key = Key>(event: K): (value: Events[K]) => void;
    off(event: Key): void;
}
export {};
