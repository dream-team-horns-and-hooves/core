import { Decoder } from '../decoder';
/**
 * Представляет собой декодер мультимедийных данных для обработки видео- и аудио-потоков.
 */
export class MediaDecoder {
    /**
     * Создает новый экземпляр MediaDecoder.
     *
     * @param {Object} options - Конфигурационные параметры для декодера мультимедиа.
     * @param {ArrayBuffer} options.target - Мультимедийные данные в форме ArrayBuffer.
     */
    constructor({ target }) {
        this.decoder = new Decoder(target);
        this.onReadyVideoFrames = this.decoder.onVideoFrames.bind(this.decoder);
        this.onReadyAudioFrames = this.decoder.onAudioFrames.bind(this.decoder);
    }
    /**
     * Получает информацию о мультимедийных данных и выполняет настройку.
     *
     * @returns {Promise<MediaInfo>} Promise, разрешающийся с информацией о мультимедийных данных.
     * @public
     */
    async getMediaInfo() {
        return await this.decoder.setupMedia();
    }
    /**
     * Запускает процесс декодирования
     *
     * @public
     */
    processMedia() {
        this.decoder.startDecode();
    }
}
