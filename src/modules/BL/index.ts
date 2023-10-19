import { MultimediaController } from '../../core/multimedia-controller';
import { readVideoFileAsBuffer } from '../../libs/readVideoFileAsBuffer';

const $fileInput = document.getElementById('file-input');

const $play = document.getElementById('play');
const $pause = document.getElementById('pause');
const $export = document.getElementById('export');

/*
    TODO: На потом
    - worker.terminate();
*/

function initialization() {
    $fileInput.addEventListener('change', readFile);

    $play.addEventListener('click', playCallback);
    $pause.addEventListener('click', pauseCallback);
    $export.addEventListener('click', exportCallback);

    const canvas = document.getElementById('canvas') as HTMLCanvasElement;

    /*
        16 / 9
    */
    canvas.width = 800;
    canvas.height = 450;

    let offscreen = canvas.transferControlToOffscreen();

    const ctrl = new MultimediaController();

    ctrl.initialization(offscreen);

    /*
        Callbacks
    */
    async function readFile(event: Event) {
        const file = (event.target as HTMLInputElement).files[0];

        if (file.type === 'image/png' || file.type === 'image/jpeg') {
            const blob = new Blob([file], { type: file.type });

            ctrl.addImage(blob);
            createImageBlock(1);

            return;
        }

        if (file.type === 'video/mp4') {
            const buffer = await readVideoFileAsBuffer(file);
            ctrl.addVideo(buffer);
        }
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

        wrapper.classList.add('wrapper-video-block');

        const width = (unit.duration / unit.timescale / 60) * 100;
        const shiftSize = (unit.start / 1000 / 60) * 100;

        element.style.width = `${width.toFixed(1)}%`;
        element.style.height = `${32}px`;
        element.style.marginLeft = `${shiftSize.toFixed(1)}%`;
        element.style.backgroundColor = '#289df2';

        element.classList.add('video-block');

        element.addEventListener('click', event => {
            const rect = element.getBoundingClientRect();
            const clickX = event.clientX - rect.left;

            const timestamp = (clickX / rect.width) * unit.duration;

            ctrl.preview({
                videoId: unit.id,
                timestamp,
            });
        });

        element.textContent = `${(unit.duration / unit.timescale).toFixed(1)}s`;

        wrapper.append(element);
        parent.append(wrapper);
    }

    function createImageBlock(unit: any) {
        const parent = document.getElementById('timelines__children');

        const wrapper = document.createElement('div');
        const element = document.createElement('div');

        wrapper.classList.add('wrapper-video-block');

        element.style.width = `${100}%`;
        element.style.height = `${32}px`;
        element.style.backgroundColor = '#f24747';

        element.classList.add('video-block');

        wrapper.append(element);
        parent.append(wrapper);
    }

    /*
        События из worker-a
    */
    ctrl.onRenderVideoSegment(segment => {
        createVideoBlock(segment);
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
