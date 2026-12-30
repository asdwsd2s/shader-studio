# Shader Studio

A browser-based material editor with **16 animated WebGL backgrounds**. Pick a shader, tune the motion, then save a still image or take the code with you.

**[Open Shader Studio →](https://asdwsd2s.github.io/shader-studio/)** · [Download ZIP](https://github.com/asdwsd2s/shader-studio/archive/refs/heads/main.zip)

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="preview.png">
  <img src="prism.webp" width="100%" alt="Prism Flow animated shader">
</picture>

[Desktop layout](preview.png)

[Phone layout](mobile.png) · [Shader collection](materials.js) · [Renderer](render.js) · [Browser checks](test.cjs)

## Try it

Open `index.html` in a browser with WebGL enabled. The editor works offline, includes local fonts and uses no backend. English is the default. Select **RU** for Russian or **EN** to return to English. The browser remembers your choice when local storage is available.

1. Open **Library** or scroll the thumbnail strip. The heart saves the selected material to **Favorites**.
2. Choose a frame ratio under the preview. Auto matches the editor area. Fixed ratios such as 16:9 or 9:16 keep the composition consistent when resizing. Use a swatch, the color picker or a six-digit hex code.
3. Change scale, speed and the two material-specific controls. **Shuffle** randomizes the current material. The reset arrow restores its defaults.
4. Open **Export** to download the current material. The preview pauses while the dialog is open.

The active material, favorites and settings are saved in local storage when available. Local file storage depends on the browser. Moving the folder or opening the editor from another origin can start a fresh session.

## Collection

![Material library](library.png)

| Category | Materials |
| --- | --- |
| Optics | Prism Flow · Liquid Chrome · Fluted Glass · Opal |
| Nature | Aurora · Red Satin · Tidal Pool · Dunes |
| Space | Solar Drift · Eclipse · Hyperdrive · Nebula |
| Graphics | Contour · Warp Grid · Soft Grain · Halftone |

## Export formats

- **HTML** includes the shader, renderer and settings in one offline page. Fixed ratios are letterboxed to preserve framing. The animation runs independently of the mouse and touch input.
- **GLSL** downloads a WebGL 1 fragment shader. The first comment contains the selected parameters. Supply resolution in pixels, time scaled by speed, scale, detail, power and RGB tint normalized to 0–1.
- **PNG** captures the current frame without controls. Choose a long edge of 1280, 1920, 2560 or 3840 pixels. The renderer redraws the frame at the chosen size, independently of preview quality.

## Controls and rendering

Use the left and right arrow keys to switch materials, F to hide or restore the interface, and Escape to close dialogs. Space toggles playback when the page body has focus.

The renderer uses one WebGL context and compiles a new shader on material selection. Pre-rendered WebP thumbnails avoid running sixteen canvases. The renderer caps pixel count, adjusts resolution in both directions based on frame time and suspends rendering in hidden tabs and dialogs. Reduced motion starts the scene paused. If WebGL is unavailable the editor shows static previews and keeps code export available.

## Browser checks

With Node.js and Playwright installed, run these commands from the project folder.

```sh
node test.cjs chromium
node test.cjs firefox
node test.cjs webkit
```

The checks cover rendering exported pages, a frozen frame during mouse movement, 4K PNG size, portrait HTML framing, file downloads, material settings, favorites, filters, keyboard controls and seven viewport sizes. Headless tests do not measure real mobile GPU performance.

Manrope is bundled under the [SIL Open Font License](fonts/LICENSE).
