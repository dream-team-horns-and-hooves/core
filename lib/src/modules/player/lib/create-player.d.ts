declare function createPlayer(): {
    addFrames: (frames: ImageBitmap[]) => void;
    mountTo: (place: Element) => void;
    play: () => void;
};
export { createPlayer };
