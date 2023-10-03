export function createCanvas() {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("bitmaprenderer");
    return { canvas, ctx };
}
