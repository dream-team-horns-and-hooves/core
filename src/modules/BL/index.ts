import { createPlayer } from '../player';

import { FileController } from '../../controllers/file';

const $fileInput = document.getElementById('file-input');
const $playBtn = document.querySelector('.play-preview');
const $previewContainer = document.querySelector('.preview__wrapper');

function initialization() {
    const fileController = new FileController();

    const videoPlayer = createPlayer();
    videoPlayer.mountTo($previewContainer);

    $fileInput.addEventListener('change', readFile);
    $playBtn.addEventListener('click', playPreview);

    function playPreview() {
        console.log('play-preview');
    }

    async function readFile(event: Event) {
        const file = (event.target as HTMLInputElement).files[0];
        fileController.addFile(file);
    }
}

initialization();
