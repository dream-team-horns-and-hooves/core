# ClipCraft Core

The video engine behind ClipCraft, a browser video editor. It reads MP4 files, decodes them with WebCodecs and draws the preview on an OffscreenCanvas, all inside a Web Worker.

> Development continued in [template-project](https://github.com/dream-team-horns-and-hooves/template-project), where the engine and the interface were merged. Look there for the finished editor, including MP4 export.

## What it does

- Splits MP4 files into tracks with mp4box
- Plays several clips in sequence and seeks to any frame
- Hides clips and recalculates their start times
- Applies grayscale and sepia filters
- Draws images over a clip in one of five positions

Export is not connected in this repository: `export()` sends the command, but the worker ignores it.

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
```

| Method | Purpose |
|---|---|
| `addVideo`, `addImage` | Add a clip, or an image over a clip |
| `play`, `pause`, `preview` | Control playback or show a single frame |
| `applyFilter`, `changeImagePosition` | Change how a clip looks |
| `switchVisibility` | Hide or show a clip |

## Development

You need Node.js 18 and a browser with WebCodecs support, such as Chrome or Edge.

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
| `src/core/encoder`, `src/core/muxer`, `src/core/export` | Early work on export |
| `src/modules/BL` | Code of the demo page |

## Team

[BehemothOz](https://github.com/BehemothOz), [SergeyKrasnolobov](https://github.com/SergeyKrasnolobov), [CptMerkury](https://github.com/CptMerkury), [Misinin](https://github.com/Misinin)
