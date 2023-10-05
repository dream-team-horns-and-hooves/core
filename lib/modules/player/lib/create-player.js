import { FramesStreamer } from "../model";
import { VideoPlayer } from "../ui";
function createPlayer() {
    const model = new FramesStreamer();
    const ui = new VideoPlayer(model);
    function addFrames(frames) {
        model.putFrames(frames);
    }
    function mountTo(place) {
        ui.mount(place);
    }
    function play() {
        ui.play();
    }
    return { addFrames, mountTo, play };
}
export { createPlayer };
