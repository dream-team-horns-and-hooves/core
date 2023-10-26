import { MultimediaController } from '../../core/multimedia-controller';
import { readVideoFileAsBuffer } from '../../libs/readVideoFileAsBuffer';

const $fileInput = document.getElementById('file-input');

const $play = document.getElementById('play');
const $pause = document.getElementById('pause');
const $export = document.getElementById('export');

const $grayscale = document.getElementById('grayscale');
const $sepia = document.getElementById('sepia');
const $none = document.getElementById('none');

const $visibility = document.getElementById('timers');

/*
    TODO: На потом
    - worker.terminate();
*/

const positions: any[] = ['top', 'right', 'bottom', 'left', 'center'];
let currentIndex = 0;

const sizes: any = {};

function getNextElement() {
    const element = positions[currentIndex];
    currentIndex = (currentIndex + 1) % positions.length;
    return element;
}

let focusedVideoId: number | null = null;

const fragments: any = [];

function initialization() {
    $fileInput.addEventListener('change', readFile);

    $play.addEventListener('click', playCallback);
    $pause.addEventListener('click', pauseCallback);
    $export.addEventListener('click', exportCallback);
    $grayscale.addEventListener('click', applyFilter);
    $sepia.addEventListener('click', applyFilter2);
    $none.addEventListener('click', resetFilter);

    const canvas = document.getElementById('canvas') as HTMLCanvasElement;

    /*
        16 / 9
    */
    canvas.width = 800;
    canvas.height = 450;
    canvas.style.backgroundColor = '#000';

    let offscreen = canvas.transferControlToOffscreen();

    const ctrl = new MultimediaController();

    ctrl.initialization(offscreen);

    /*
        Callbacks
    */
    async function readFile(event: Event) {
        const file = (event.target as HTMLInputElement).files[0];

        if (file.type === 'image/png' || file.type === 'image/jpeg') {
            if (focusedVideoId) {
                const blob = new Blob([file], { type: file.type });

                ctrl.addImage({ videoId: focusedVideoId.toString(), blob });
            }

            return;
        }

        if (file.type === 'video/mp4') {
            const buffer = await readVideoFileAsBuffer(file);
            ctrl.addVideo(buffer);
        }
    }

    function applyFilter() {
        ctrl.applyFilter({ videoId: focusedVideoId.toString(), filter: 'grayscale' });
    }

    function applyFilter2() {
        ctrl.applyFilter({ videoId: focusedVideoId.toString(), filter: 'sepia' });
    }

    function resetFilter() {
        ctrl.applyFilter({ videoId: focusedVideoId.toString(), filter: 'none' });
    }

    function playCallback() {
        ctrl.play();
    }

    function pauseCallback() {
        ctrl.pause();
    }

    function exportCallback() {
        ctrl.export('720р');
    }

    /*
       Create elements
    */

    function createVideoBlock(unit: any) {
        const parent = document.getElementById('timelines__children');

        const wrapper = document.createElement('div');
        const element = document.createElement('div');
        const button = document.createElement('button');

        wrapper.classList.add('wrapper-video-block');

        const width = (unit.duration / unit.timescale / 60) * 100;
        const shiftSize = (unit.start / 1000 / 60) * 100;

        element.style.width = `${width.toFixed(1)}%`;
        element.style.height = `${32}px`;
        element.style.marginLeft = `${shiftSize.toFixed(1)}%`;
        element.style.backgroundColor = '#289df2';

        element.classList.add('video-block');

        sizes[unit.id] = {
            w: `${width.toFixed(1)}%`,
            s: `${shiftSize.toFixed(1)}%`,
        };

        element.addEventListener('click', event => {
            focusedVideoId = unit.id;

            const rect = element.getBoundingClientRect();
            const clickX = event.clientX - rect.left;

            const timestamp = (clickX / rect.width) * unit.duration;

            ctrl.preview({
                videoId: unit.id,
                timestamp,
            });
        });

        wrapper.dataset.videoId = unit.id;

        button.addEventListener('click', () => {
            ctrl.switchVisibility(unit.id);
            // wrapper.classList.toggle('hidden');

            const elements = document.querySelectorAll(`[data-video-id="${unit.id}"]`) as any;

            elements.forEach((e: any) => {
                e.classList.toggle('hidden');
            });
        });

        const text = `${(unit.duration / unit.timescale).toFixed(1)}s`;

        element.textContent = text;
        button.textContent = text;

        fragments.push(wrapper);

        $visibility.append(button);
        wrapper.append(element);
        parent.append(wrapper);
    }

    function updatePosition(times: any) {
        times.forEach((time: any) => {
            const [videoId, startTime] = time;

            const elements = document.querySelectorAll(`[data-video-id="${videoId}"]`) as any;

            elements.forEach((e: any) => {
                const shiftSize = (startTime / 1000 / 60) * 100;
                e.firstElementChild.style.marginLeft = `${shiftSize.toFixed(1)}%`;
            });
        });
    }

    function createImageBlock(id: string) {
        const parent = document.getElementById('timelines__children');

        const wrapper = document.createElement('div');
        const element = document.createElement('div');

        wrapper.classList.add('wrapper-video-block');

        const { w, s } = sizes[focusedVideoId];

        element.style.width = w;
        element.style.height = `${32}px`;
        element.style.marginLeft = s;
        element.style.backgroundColor = '#f24747';

        element.classList.add('video-block');

        wrapper.dataset.videoId = `${focusedVideoId}`;

        element.addEventListener('click', () => {
            if (focusedVideoId) {
                ctrl.changeImagePosition({ imageId: id, position: getNextElement() });
            }
        });

        wrapper.append(element);
        parent.append(wrapper);
    }

    /*
        События из worker-a
    */
    ctrl.onRenderVideoSegment(segment => {
        createVideoBlock(segment);
    });

    ctrl.onRecalculateTimeAfterChangeVisibility(({ times }) => {
        updatePosition(times);
    });

    ctrl.onRenderImageSegment(({ id }) => {
        createImageBlock(id);
    });

    ctrl.onPlaybackTime(data => console.log('onPlaybackTime', data));

    ctrl.onFinish(data => {
        const blob = new Blob([data.buffer]);
        downloadBlob(blob);
    });

    /*
        Скачивание
    */
    function downloadBlob(blob: Blob) {
        let url = window.URL.createObjectURL(blob);
        let a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = 'craft.mp4';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
    }
}

initialization();
