# ClipCraft Core

The video engine behind ClipCraft, a browser video editor. It reads MP4 files, decodes them with WebCodecs, draws the preview on an OffscreenCanvas and exports the result to MP4, all inside a Web Worker.

> The finished editor is [template-project](https://github.com/dream-team-horns-and-hooves/template-project). It includes this repository and the interface from [client](https://github.com/dream-team-horns-and-hooves/client) as Git submodules.

## What it does

- Splits MP4 files into tracks with mp4box
- Plays several clips in sequence and seeks to any frame
- Hides clips and recalculates their start times
- Applies filters: grayscale, sepia, invert, brighten or darken
- Draws images over a clip in one of five positions
- Exports the timeline to MP4 (H.264, 30 fps) in 1080p, 720p or 480p

## Usage

`MultimediaController` starts the worker and is the only class the interface needs.

```ts
const controller = new MultimediaController();

// Give the worker control of the preview canvas
controller.initialization(canvas.transferControlToOffscreen());

controller.onRenderVideoSegment(({ id }) => {
    controller.applyFilter({ videoId: id, filter: 'sepia' });
    controller.play();
});

controller.addVideo(await file.arrayBuffer());

// Export: the worker returns the finished MP4 file as an ArrayBuffer
controller.onFinish(({ buffer }) => saveFile(new Blob([buffer], { type: 'video/mp4' })));
controller.export();
```

| Method | Purpose |
|---|---|
| `addVideo`, `addImage` | Add a clip, or an image over a clip |
| `play`, `pause`, `preview` | Control playback or show a single frame |
| `applyFilter`, `changeImagePosition` | Change how a clip looks |
| `switchVisibility` | Hide or show a clip |
| `export`, `onFinish` | Build an MP4 file and receive it |

## Development

You need Node.js 18 or newer and a browser with WebCodecs support, such as Chrome or Edge.

```bash
npm install
npm run dev
```

This opens the demo page from `example/` on port 8080. `npm run build` compiles the library into `lib/`.

## Structure

| Folder | What is inside |
|---|---|
| `src/core/multimedia-controller` | Public API and worker message types |
| `src/core/engine` | Playback, clip order, preview rendering |
| `src/core/demuxer`, `src/core/decoder` | Reading and decoding MP4 |
| `src/core/builder`, `src/core/encoder`, `src/core/muxer` | Export to MP4 |
| `src/modules/BL` | Code of the demo page |

## Team

[BehemothOz](https://github.com/BehemothOz), [SergeyKrasnolobov](https://github.com/SergeyKrasnolobov), [CptMerkury](https://github.com/CptMerkury), [Misinin](https://github.com/Misinin)
