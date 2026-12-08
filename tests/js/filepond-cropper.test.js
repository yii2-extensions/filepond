import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

/**
 * Unit tests for the Cropper.js editor (`src/asset/cropper/filepond-cropper.js`).
 *
 * Cropper.js is replaced by a fake exposing the element API the editor uses; jsdom lacks `<dialog>` modality and object
 * URLs, so both are stubbed. The `CropperTransform` extension itself runs against real FilePond in
 * `filepond-extensions.test.js`.
 */
const cropper = vi.hoisted(() => ({ image: null, instances: [], selection: null }));

vi.mock('cropperjs', () => ({
  default: class FakeCropper {
    constructor(element, options) {
      this.element = element;
      this.options = options;
      this.destroy = vi.fn();
      cropper.instances.push(this);
    }

    getCropperImage() {
      return cropper.image;
    }

    getCropperSelection() {
      return cropper.selection;
    }
  },
}));

const CLASS = 'yii2-filepond-cropper';
const ICONS = {
  flipHorizontal:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v2m0 4v2m0 4v2m0 4v2"></path>'
    + '<path d="M9 6v12H3z"></path><path d="M15 6v12h6z"></path></svg>',
  flipVertical:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h2m4 0h2m4 0h2m4 0h2"></path>'
    + '<path d="M18 9H6V3z"></path><path d="M18 15H6v6z"></path></svg>',
  reset:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="1 4 1 10 7 10"></polyline>'
    + '<path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>',
  rotateLeft:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="10" y="10" width="11" height="11" rx="1.5"></rect>'
    + '<path d="M14 4H9a5 5 0 0 0-5 5v3"></path><polyline points="1 9 4 12 7 9"></polyline></svg>',
  rotateRight:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="10" width="11" height="11" rx="1.5"></rect>'
    + '<path d="M10 4h5a5 5 0 0 1 5 5v3"></path><polyline points="17 9 20 12 23 9"></polyline></svg>',
  zoomIn:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle>'
    + '<line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line>'
    + '<line x1="8" y1="11" x2="14" y2="11"></line></svg>',
  zoomOut:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle>'
    + '<line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>',
};

/**
 * Image of 1200x800 natural pixels shown at half size with its top-left corner at the canvas origin, which fills the
 * default 600x400 canvas of `FakeCropperImage`.
 */
const TRANSFORM = [0.5, 0, 0, 0.5, -300, -200];

/**
 * Tool titles in toolbar order with the default labels.
 */
const TOOLS = ['Zoom out', 'Zoom in', 'Rotate left', 'Rotate right', 'Flip horizontal', 'Flip vertical', 'Reset'];

function expectedTemplate(aspectRatio) {
  const ratio = aspectRatio === undefined ? '' : ` aspect-ratio="${aspectRatio}"`;

  return '<cropper-canvas background>'
    + '<cropper-image scalable translatable initial-fit="contain"></cropper-image>'
    + '<cropper-shade hidden></cropper-shade>'
    + '<cropper-handle action="select" plain></cropper-handle>'
    + `<cropper-selection initial-coverage="0.8" movable resizable precise${ratio}>`
    + '<cropper-grid role="grid" covered></cropper-grid>'
    + '<cropper-crosshair centered></cropper-crosshair>'
    + '<cropper-handle action="move" theme-color="rgba(255, 255, 255, 0.35)"></cropper-handle>'
    + '<cropper-handle action="n-resize"></cropper-handle>'
    + '<cropper-handle action="e-resize"></cropper-handle>'
    + '<cropper-handle action="s-resize"></cropper-handle>'
    + '<cropper-handle action="w-resize"></cropper-handle>'
    + '<cropper-handle action="ne-resize"></cropper-handle>'
    + '<cropper-handle action="nw-resize"></cropper-handle>'
    + '<cropper-handle action="se-resize"></cropper-handle>'
    + '<cropper-handle action="sw-resize"></cropper-handle>'
    + '</cropper-selection>'
    + '</cropper-canvas>';
}

class FakeCropperImage {
  constructor(transform = TRANSFORM, naturalWidth = 1200, naturalHeight = 800, canvas = [600, 400]) {
    this.$image = { naturalWidth, naturalHeight };
    this.parentElement = { offsetWidth: canvas[0], offsetHeight: canvas[1] };
    this.transform = transform;
    this.readyCallbacks = [];
    this.$zoom = vi.fn();
    this.$setTransform = vi.fn((matrix) => {
      this.transform = [...matrix];
    });
  }

  /**
   * Makes Cropper.js keep its transform, as when a listener cancels it.
   */
  refuse() {
    this.$setTransform.mockImplementation(() => {});

    return this;
  }

  $getTransform() {
    return [...this.transform];
  }

  $ready(callback) {
    this.readyCallbacks.push(callback);
  }

  ready() {
    this.readyCallbacks.forEach((callback) => callback());
  }
}

class FakeSelection {
  constructor({ x = 150, y = 50, width = 300, height = 300, parentHeight = 400 } = {}) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.aspectRatio = undefined;
    this.parentElement = parentHeight === null ? null : { offsetHeight: parentHeight };
    this.$center = vi.fn();
    this.$change = vi.fn((nextX, nextY, nextWidth, nextHeight) => {
      this.x = nextX;
      this.y = nextY;
      this.width = nextWidth;
      this.height = nextHeight;
    });
  }
}

async function load() {
  vi.resetModules();

  return import('../../src/asset/cropper/filepond-cropper.js');
}

function queryDialog() {
  const dialog = document.querySelector(`dialog.${CLASS}`);
  const find = (suffix) => dialog?.querySelector(`.${CLASS}__${suffix}`) ?? null;

  return {
    apply: find('button--primary'),
    cancel: dialog?.querySelectorAll(`.${CLASS}__button`)[0] ?? null,
    dialog,
    image: find('image'),
    ratios: dialog === null ? [] : Array.from(dialog.querySelectorAll(`.${CLASS}__ratio`)),
    tools: dialog === null ? [] : Array.from(dialog.querySelectorAll(`.${CLASS}__tool`)),
  };
}

/**
 * Opens the dialog with settings normalized like the extension does and returns its parts and settled state.
 */
async function openEditor(props = {}, previousCrop = null) {
  const module = await load();
  const controller = new AbortController();
  const file = new Blob(['image'], { type: 'image/png' });
  const outcome = { settled: false };
  const promise = module.openCropDialog(file, module.createSettings(props), previousCrop, controller.signal);

  promise.then(
    (value) => Object.assign(outcome, { settled: true, value }),
    (error) => Object.assign(outcome, { error, settled: true }),
  );

  return { controller, file, module, outcome, promise, ...queryDialog() };
}

function loadImage(image) {
  image.dispatchEvent(new Event('load'));
}

/**
 * Returns the tool button with the given title.
 */
function tool(tools, title) {
  return tools.find((button) => button.title === title);
}

function pressed(buttons) {
  return buttons.map((button) => [
    button.textContent,
    button.classList.contains('is-active'),
    button.getAttribute('aria-pressed'),
  ]);
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('filepond-cropper', () => {
  beforeEach(() => {
    cropper.image = new FakeCropperImage();
    cropper.instances = [];
    cropper.selection = new FakeSelection();
    HTMLDialogElement.prototype.showModal = vi.fn(function () {
      this.setAttribute('open', '');
    });
    HTMLDialogElement.prototype.close = vi.fn(function () {
      this.removeAttribute('open');
    });
    window.URL.createObjectURL = vi.fn(() => 'blob:filepond');
    window.URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    delete HTMLDialogElement.prototype.showModal;
    delete HTMLDialogElement.prototype.close;
    delete window.URL.createObjectURL;
    delete window.URL.revokeObjectURL;
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  describe('parseAspectRatio', () => {
    test.each([
      [1.5, 1.5],
      [0, null],
      [-1, null],
      [Infinity, null],
      [NaN, null],
      ['free', null],
      [' FREE ', null],
      ['16:9', 16 / 9],
      ['1:2', 0.5],
      ['0:9', null],
      ['16:0', null],
      ['1:2:3', null],
      ['1.5', 1.5],
      ['0', null],
      ['-1', null],
      ['Infinity', null],
      ['abc', null],
      [null, null],
      [undefined, null],
      [{}, null],
    ])('parses %j as %j', async (value, expected) => {
      const { parseAspectRatio } = await load();

      expect(parseAspectRatio(value)).toBe(expected);
    });
  });

  describe('createSettings', () => {
    test('falls back to the defaults', async () => {
      const { DEFAULT_ASPECT_RATIOS, DEFAULT_LABELS, createSettings } = await load();

      expect(createSettings({})).toEqual({
        aspectRatio: undefined,
        aspectRatios: DEFAULT_ASPECT_RATIOS,
        labels: DEFAULT_LABELS,
        options: {},
        rotateFlip: true,
      });
      expect(DEFAULT_ASPECT_RATIOS, 'Default presets.').toEqual(['free', '1:1', '16:9', '4:3', '3:2']);
      expect(DEFAULT_LABELS, 'Default labels.').toEqual({
        apply: 'Apply',
        cancel: 'Cancel',
        flipHorizontal: 'Flip horizontal',
        flipVertical: 'Flip vertical',
        free: 'Free',
        reset: 'Reset',
        rotateLeft: 'Rotate left',
        rotateRight: 'Rotate right',
        title: 'Edit image',
        zoomIn: 'Zoom in',
        zoomOut: 'Zoom out',
      });
    });

    test('merges labels and copies options', async () => {
      const { createSettings } = await load();
      const options = { background: false };
      const settings = createSettings({
        aspectRatio: '1:1',
        aspectRatios: ['1:1'],
        labels: { apply: 'Aplicar' },
        options,
      });

      expect(settings).toEqual({
        aspectRatio: '1:1',
        aspectRatios: ['1:1'],
        labels: expect.objectContaining({ apply: 'Aplicar', cancel: 'Cancel' }),
        options: { background: false },
        rotateFlip: true,
      });
      expect(settings.options, 'Options must be copied.').not.toBe(options);
    });

    test.each([
      [false, false],
      [true, true],
      [undefined, true],
      [0, true],
    ])('turns the rotate and flip buttons off only for rotateFlip %j', async (rotateFlip, expected) => {
      const { createSettings } = await load();

      expect(createSettings({ rotateFlip }).rotateFlip).toBe(expected);
    });

    test('ignores presets that are not a list', async () => {
      const { DEFAULT_ASPECT_RATIOS, createSettings } = await load();

      expect(createSettings({ aspectRatios: 'free' }).aspectRatios).toBe(DEFAULT_ASPECT_RATIOS);
    });
  });

  describe('isCroppable', () => {
    test.each([
      [new Blob([''], { type: 'image/png' }), true],
      [new File([''], 'a.jpg', { type: 'image/jpeg' }), true],
      [new Blob([''], { type: 'image/svg+xml' }), false],
      [new Blob([''], { type: 'x-image/png' }), false],
      [new Blob([''], { type: 'text/plain' }), false],
      [{ type: 'image/png' }, false],
      [undefined, false],
    ])('accepts %o: %j', async (file, expected) => {
      const { isCroppable } = await load();

      expect(isCroppable(file)).toBe(expected);
    });
  });

  describe('rectangles', () => {
    test('maps a canvas selection to source pixels', async () => {
      const { toSourceRectangle } = await load();

      expect(toSourceRectangle({ x: 150, y: 50, width: 300, height: 300 }, cropper.image)).toEqual({
        x: 300,
        y: 100,
        width: 600,
        height: 600,
      });
    });

    test('accounts for zoom and translation', async () => {
      const { toSourceRectangle } = await load();
      const image = new FakeCropperImage([0.25, 0, 0, 0.5, 10, 20]);

      expect(toSourceRectangle({ x: 572.5, y: 320, width: 75, height: 100 }, image)).toEqual({
        x: 450,
        y: 200,
        width: 300,
        height: 200,
      });
    });

    test('rounds fractional coordinates', async () => {
      const { toSourceRectangle } = await load();

      const image = new FakeCropperImage([1, 0, 0, 1, 0, 0]);

      expect(toSourceRectangle({ x: 0.3, y: 0.6, width: 100.4, height: 100.6 }, image)).toEqual({
        x: 0,
        y: 1,
        width: 100,
        height: 101,
      });
    });

    test('clips a selection that extends past the image', async () => {
      const { toSourceRectangle } = await load();
      const image = new FakeCropperImage([1, 0, 0, 1, 0, 0]);

      expect(toSourceRectangle({ x: -100, y: -50, width: 300, height: 200 }, image), 'Top-left overflow.').toEqual({
        x: 0,
        y: 0,
        width: 200,
        height: 150,
      });
      expect(toSourceRectangle({ x: 1100, y: 700, width: 300, height: 200 }, image), 'Bottom-right overflow.').toEqual({
        x: 1100,
        y: 700,
        width: 100,
        height: 100,
      });
      expect(toSourceRectangle({ x: 1300, y: 900, width: 50, height: 50 }, image), 'Outside the image.').toEqual({
        x: 1200,
        y: 800,
        width: 0,
        height: 0,
      });
    });

    test.each([
      ['a free selection keeps the overlap', null, 1200, 200, { x: 429, y: -71.5 }, { x: 429, y: 0, width: 343, height: 200 }],
      ['a square preset narrows a wide overlap', 1, 1200, 200, { x: 429, y: -71.5 }, { x: 501, y: 0, width: 200, height: 200 }],
      ['a square preset shortens a tall overlap', 1, 200, 1200, { x: -71.5, y: 429 }, { x: 0, y: 501, width: 200, height: 200 }],
    ])('clips a selection past the image: %s', async (_label, ratio, width, height, origin, expected) => {
      const { toSourceRectangle } = await load();
      const image = new FakeCropperImage([1, 0, 0, 1, 0, 0], width, height);

      expect(toSourceRectangle({ ...origin, width: 343, height: 343 }, image, ratio)).toEqual(expected);
    });

    test.each([
      ['wide', { x: 100, y: -40, width: 320, height: 180 }, { x: 136, y: 0, width: 249, height: 140 }],
      ['tall', { x: 1040, y: -20, width: 320, height: 180 }, { x: 1040, y: 25, width: 160, height: 90 }],
    ])('keeps a 16:9 preset for a %s overlap', async (_label, selection, expected) => {
      const { toSourceRectangle } = await load();
      const image = new FakeCropperImage([1, 0, 0, 1, 0, 0], 1200, 140);

      expect(toSourceRectangle(selection, image, 16 / 9)).toEqual(expected);
    });

    test('keeps a selection inside the image that has the preset ratio', async () => {
      const { toSourceRectangle } = await load();
      const image = new FakeCropperImage([1, 0, 0, 1, 0, 0]);

      expect(toSourceRectangle({ x: 100, y: 100, width: 320, height: 180 }, image, 16 / 9)).toEqual({
        x: 100,
        y: 100,
        width: 320,
        height: 180,
      });
    });

    test('maps a source rectangle back to canvas pixels', async () => {
      const { toCanvasRectangle } = await load();

      const image = new FakeCropperImage([0.25, 0, 0, 0.5, 10, 20]);

      expect(toCanvasRectangle({ x: 300, y: 100, width: 600, height: 600 }, cropper.image)).toEqual({
        x: 150,
        y: 50,
        width: 300,
        height: 300,
      });
      expect(toCanvasRectangle({ x: 450, y: 200, width: 300, height: 200 }, image)).toEqual({
        x: 572.5,
        y: 320,
        width: 75,
        height: 100,
      });
    });
  });

  describe('orientation', () => {
    test.each([
      [null, { rotate: 0, flipX: false, flipY: false }],
      [{ rect: {}, aspectRatio: 1 }, { rotate: 0, flipX: false, flipY: false }],
      [{ rotate: 90, flipX: true, flipY: false }, { rotate: 90, flipX: true, flipY: false }],
      [{ rotate: 270, flipY: true }, { rotate: 270, flipX: false, flipY: true }],
    ])('reads the orientation of %j', async (crop, expected) => {
      const { toOrientation } = await load();

      expect(toOrientation(crop)).toEqual(expected);
    });

    test.each([
      [{ rotate: 0, flipX: false, flipY: false }, true],
      [{ rotate: 90, flipX: false, flipY: false }, false],
      [{ rotate: 0, flipX: true, flipY: false }, false],
      [{ rotate: 0, flipX: false, flipY: true }, false],
    ])('tells whether %j is upright', async (orientation, expected) => {
      const { isUpright } = await load();

      expect(isUpright(orientation)).toBe(expected);
    });

    test.each([
      [0, 90, 90],
      [270, 90, 0],
      [0, -90, 270],
      [90, -90, 0],
    ])('turns from %i by %i degrees to %i', async (rotate, degrees, expected) => {
      const { turnOrientation } = await load();

      expect(turnOrientation({ rotate, flipX: true, flipY: false }, degrees)).toEqual({
        rotate: expected,
        flipX: true,
        flipY: false,
      });
    });

    test.each([
      ['mirrors an upright image left to right', [0, false, false], true, [0, true, false]],
      ['mirrors an upright image top to bottom', [0, false, false], false, [0, false, true]],
      ['reverses the rotation of a turned image', [90, false, false], true, [270, true, false]],
      ['undoes a mirror', [0, true, false], true, [0, false, false]],
      ['stores both mirrors as a half turn', [0, true, false], false, [180, false, false]],
      ['adds the half turn to a reversed rotation', [90, false, true], true, [90, false, false]],
      ['keeps a half turn without mirrors', [180, false, false], false, [180, false, true]],
    ])('%s', async (_label, [rotate, flipX, flipY], horizontal, [nextRotate, nextX, nextY]) => {
      const { mirrorOrientation } = await load();

      expect(mirrorOrientation({ rotate, flipX, flipY }, horizontal)).toEqual({
        rotate: nextRotate,
        flipX: nextX,
        flipY: nextY,
      });
    });

    test.each([
      [0, false, false, [1, 0, 0, 1]],
      [0, true, false, [-1, 0, 0, 1]],
      [0, false, true, [1, 0, 0, -1]],
      [90, false, false, [0, 1, -1, 0]],
      [90, true, false, [0, -1, -1, 0]],
      [90, false, true, [0, 1, 1, 0]],
      [180, false, false, [-1, 0, 0, -1]],
      [180, true, false, [1, 0, 0, -1]],
      [180, false, true, [-1, 0, 0, 1]],
      [270, false, false, [0, -1, 1, 0]],
      [270, true, false, [0, 1, 1, 0]],
      [270, false, true, [0, -1, -1, 0]],
    ])('shows rotate %i, flipX %j, flipY %j with the matrix %j', async (rotate, flipX, flipY, expected) => {
      const { toOrientationMatrix } = await load();

      expect(toOrientationMatrix({ rotate, flipX, flipY })).toEqual(expected);
    });
  });

  describe('rectangles in another orientation', () => {
    // 1200x800 image turned a quarter at half size: shown 400x600 with its top-left corner at (100, -100).
    const TURNED = [0, 0.5, -0.5, 0, -300, -200];

    test.each([
      ['a quarter turn', TURNED],
      ['a quarter turn with a mirror', [0, -0.5, -0.5, 0, -300, -200]],
      ['the opposite quarter turn', [0, -0.5, 0.5, 0, -300, -200]],
    ])('maps a selection after %s into pixels of the turned image', async (_label, transform) => {
      const { toCanvasRectangle, toSourceRectangle } = await load();
      const image = new FakeCropperImage(transform);
      const rect = { x: 100, y: 300, width: 200, height: 400 };

      expect(toSourceRectangle({ x: 150, y: 50, width: 100, height: 200 }, image), 'Canvas to image.').toEqual(rect);
      expect(toCanvasRectangle(rect, image), 'Image to canvas.').toEqual({ x: 150, y: 50, width: 100, height: 200 });
    });

    test('clips a selection to the turned image', async () => {
      const { toSourceRectangle } = await load();
      const image = new FakeCropperImage(TURNED);

      expect(toSourceRectangle({ x: 50, y: -150, width: 500, height: 700 }, image)).toEqual({
        x: 0,
        y: 0,
        width: 800,
        height: 1200,
      });
    });

    test('keeps a 16:9 preset in the turned image', async () => {
      const { toSourceRectangle } = await load();
      const image = new FakeCropperImage(TURNED);

      expect(toSourceRectangle({ x: 50, y: 0, width: 640, height: 100 }, image, 16 / 9)).toEqual({
        x: 222,
        y: 200,
        width: 356,
        height: 200,
      });
    });

    test.each([
      ['left to right', [-0.5, 0, 0, 0.5, -300, -200]],
      ['top to bottom', [0.5, 0, 0, -0.5, -300, -200]],
      ['in both directions', [-0.5, 0, 0, -0.5, -300, -200]],
    ])('maps a selection of an image mirrored %s', async (_label, transform) => {
      const { toCanvasRectangle, toSourceRectangle } = await load();
      const image = new FakeCropperImage(transform);

      expect(toSourceRectangle({ x: 150, y: 50, width: 300, height: 300 }, image)).toEqual({
        x: 300,
        y: 100,
        width: 600,
        height: 600,
      });
      expect(toCanvasRectangle({ x: 300, y: 100, width: 600, height: 600 }, image)).toEqual({
        x: 150,
        y: 50,
        width: 300,
        height: 300,
      });
    });
  });

  describe('rotate and flip', () => {
    /**
     * 1600x800 image fitted into the 600x400 canvas: shown 600x300 at (0, 50).
     */
    const WIDE = [0.375, 0, 0, 0.375, -500, -200];

    async function openReady(props = {}, previousCrop = null) {
      const editor = await openEditor(props, previousCrop);

      loadImage(editor.image);
      cropper.image.ready();

      return editor;
    }

    test('disables the buttons until Cropper.js shows the image', async () => {
      const { image, tools } = await openEditor();
      const disabled = () => tools.map((button) => button.disabled);

      expect(disabled(), 'Disabled before the image loads.').toEqual([false, false, true, true, true, true, false]);

      TOOLS.slice(2, 6).forEach((title) => tool(tools, title).click());
      loadImage(image);
      TOOLS.slice(2, 6).forEach((title) => tool(tools, title).click());

      expect(disabled(), 'Disabled until the image is shown.').toEqual([false, false, true, true, true, true, false]);
      expect(cropper.image.$setTransform, 'Nothing is transformed before the image is shown.').not.toHaveBeenCalled();
      expect(cropper.selection.$change, 'The selection stays.').not.toHaveBeenCalled();

      cropper.image.ready();

      expect(disabled(), 'Enabled once the image is shown.').toEqual(Array(7).fill(false));
    });

    test('ignores the buttons when Cropper.js exposes no selection', async () => {
      cropper.selection = null;

      const { tools } = await openReady();

      TOOLS.slice(2, 6).forEach((title) => tool(tools, title).click());

      expect(cropper.image.$setTransform).not.toHaveBeenCalled();
    });

    test('turns the image right, fits it and starts the selection over', async () => {
      cropper.image = new FakeCropperImage(WIDE, 1600, 800);

      const { tools } = await openReady();

      tool(tools, 'Rotate right').click();

      expect(cropper.image.$setTransform).toHaveBeenCalledExactlyOnceWith([0, 0.25, -0.25, 0, -500, -200]);
      expect(cropper.selection.$change).toHaveBeenCalledExactlyOnceWith(
        expect.closeTo(220),
        expect.closeTo(40),
        expect.closeTo(160),
        expect.closeTo(320),
        NaN,
        true,
      );
    });

    test('turns the image left with a fixed preset', async () => {
      cropper.image = new FakeCropperImage(WIDE, 1600, 800);

      const { tools } = await openReady({ aspectRatio: '16:9' });

      tool(tools, 'Rotate left').click();

      expect(cropper.image.$setTransform).toHaveBeenCalledExactlyOnceWith([0, -0.25, 0.25, 0, -500, -200]);
      expect(cropper.selection.$change).toHaveBeenCalledExactlyOnceWith(
        expect.closeTo(220),
        expect.closeTo(155),
        expect.closeTo(160),
        expect.closeTo(90),
        16 / 9,
        true,
      );
    });

    test('fits a turned image that is limited by the canvas width', async () => {
      cropper.image = new FakeCropperImage([0.25, 0, 0, 0.25, -200, -500], 800, 1600, [400, 600]);

      const { tools } = await openReady();

      tool(tools, 'Rotate right').click();

      expect(cropper.image.$setTransform).toHaveBeenCalledExactlyOnceWith([0, 0.25, -0.25, 0, -200, -500]);
    });

    test('mirrors the image left to right and the selection with it', async () => {
      cropper.selection = new FakeSelection({ x: 100, y: 20 });

      const { tools } = await openReady();

      tool(tools, 'Flip horizontal').click();

      expect(cropper.image.$setTransform).toHaveBeenCalledExactlyOnceWith([-0.5, 0, 0, 0.5, -300, -200]);
      expect(cropper.selection.$change).toHaveBeenCalledExactlyOnceWith(200, 20, 300, 300, NaN, true);
    });

    test('mirrors the image top to bottom and the selection with it, keeping the preset', async () => {
      cropper.selection = new FakeSelection({ x: 100, y: 20 });

      const { tools } = await openReady({ aspectRatio: '1:1' });

      tool(tools, 'Flip vertical').click();

      expect(cropper.image.$setTransform).toHaveBeenCalledExactlyOnceWith([0.5, 0, 0, -0.5, -300, -200]);
      expect(cropper.selection.$change).toHaveBeenCalledExactlyOnceWith(100, 80, 300, 300, 1, true);
    });

    test('mirrors a turned image with its zoom and translation', async () => {
      cropper.image = new FakeCropperImage([0, 0.5, -0.5, 0, -280, -190]);

      const { tools } = await openReady({}, { rect: { x: 0, y: 0, width: 10, height: 10 }, aspectRatio: null, rotate: 90 });

      cropper.image.$setTransform.mockClear();
      cropper.image.transform = [0, 0.5, -0.5, 0, -280, -190];
      tool(tools, 'Flip horizontal').click();

      expect(cropper.image.$setTransform).toHaveBeenCalledExactlyOnceWith([0, 0.5, 0.5, 0, -280, -190]);
    });

    test('keeps the orientation and the selection when Cropper.js refuses the transform', async () => {
      cropper.image = new FakeCropperImage().refuse();

      const { apply, outcome, tools } = await openReady();

      TOOLS.slice(2, 6).forEach((title) => tool(tools, title).click());
      apply.click();
      await flush();

      expect(cropper.selection.$change, 'The selection stays.').not.toHaveBeenCalled();
      expect(outcome.value, 'The state describes the shown image.').toEqual({
        rect: { x: 300, y: 100, width: 600, height: 600 },
        aspectRatio: null,
      });
    });

    test('posts the orientation with a rectangle of the turned image', async () => {
      cropper.image = new FakeCropperImage(WIDE, 1600, 800);

      const { apply, outcome, tools } = await openReady();

      tool(tools, 'Rotate right').click();
      apply.click();
      await flush();

      expect(outcome.value).toEqual({
        rect: { x: 80, y: 160, width: 640, height: 1280 },
        aspectRatio: null,
        rotate: 90,
        flipX: false,
        flipY: false,
      });
    });

    test('posts two mirrors as a half turn', async () => {
      const { apply, outcome, tools } = await openReady();

      tool(tools, 'Flip horizontal').click();
      tool(tools, 'Flip vertical').click();
      apply.click();
      await flush();

      expect(cropper.image.transform, 'Shown upside down.').toEqual([-0.5, 0, 0, -0.5, -300, -200]);
      expect(outcome.value).toEqual({
        rect: { x: 300, y: 100, width: 600, height: 600 },
        aspectRatio: null,
        rotate: 180,
        flipX: false,
        flipY: false,
      });
    });

    test('posts no orientation once the image is upright again', async () => {
      const { apply, outcome, tools } = await openReady();

      tool(tools, 'Rotate right').click();
      tool(tools, 'Rotate left').click();
      tool(tools, 'Flip vertical').click();
      tool(tools, 'Flip vertical').click();
      apply.click();
      await flush();

      expect(Object.keys(outcome.value)).toEqual(['rect', 'aspectRatio']);
    });

    test('shows a stored orientation before restoring its rectangle', async () => {
      cropper.image = new FakeCropperImage(WIDE, 1600, 800);

      const { apply, outcome } = await openReady(
        { aspectRatios: ['free', '1:1'] },
        { rect: { x: 100, y: 200, width: 400, height: 400 }, aspectRatio: 1, rotate: 270, flipX: true, flipY: false },
      );

      expect(cropper.image.$setTransform).toHaveBeenCalledExactlyOnceWith([0, 0.25, 0.25, 0, -500, -200]);
      expect(cropper.selection.$change).toHaveBeenCalledExactlyOnceWith(225, 50, 100, 100, 1, true);

      apply.click();
      await flush();

      expect(outcome.value, 'Apply keeps the stored orientation.').toEqual({
        rect: { x: 100, y: 200, width: 400, height: 400 },
        aspectRatio: 1,
        rotate: 270,
        flipX: true,
        flipY: false,
      });
    });

    test('fits a stored half turn into the canvas without swapping its sides', async () => {
      cropper.image = new FakeCropperImage(WIDE, 1600, 800);

      await openReady({}, { rect: { x: 0, y: 0, width: 800, height: 400 }, aspectRatio: null, rotate: 180 });

      expect(cropper.image.$setTransform).toHaveBeenCalledExactlyOnceWith([-0.375, 0, 0, -0.375, -500, -200]);
      expect(cropper.selection.$change).toHaveBeenCalledExactlyOnceWith(0, 50, 300, 150, NaN, true);
    });

    test('skips the stored rectangle when Cropper.js refuses the stored orientation', async () => {
      cropper.image = new FakeCropperImage().refuse();

      const { apply, outcome } = await openReady({}, {
        rect: { x: 0, y: 0, width: 10, height: 10 },
        aspectRatio: null,
        rotate: 90,
      });

      expect(cropper.selection.$change, 'The rectangle belongs to another orientation.').not.toHaveBeenCalled();

      apply.click();
      await flush();

      expect(Object.keys(outcome.value), 'The state describes the shown image.').toEqual(['rect', 'aspectRatio']);
    });

    test('keeps the transform of an upright stored crop', async () => {
      await openReady({}, { rect: { x: 300, y: 100, width: 600, height: 600 }, aspectRatio: null });

      expect(cropper.image.$setTransform).not.toHaveBeenCalled();
      expect(cropper.selection.$change).toHaveBeenCalledExactlyOnceWith(150, 50, 300, 300, NaN, true);
    });
  });

  describe('dialog', () => {
    test('renders the dialog structure and opens it modally', async () => {
      const editor = await openEditor({ aspectRatios: ['free', '16:9'] });
      const { apply, cancel, dialog, file, image, ratios, tools } = editor;
      const [header, body, footer] = dialog.children;
      const [toolbar, actions] = footer.children;
      const group = dialog.querySelector(`.${CLASS}__ratios`);

      expect(dialog.parentElement, 'Dialog must be appended to the body.').toBe(document.body);
      expect(dialog.className, 'Dialog class.').toBe(CLASS);
      expect(dialog.showModal, 'Dialog must open modally.').toHaveBeenCalledOnce();
      expect(dialog.getAttribute('aria-labelledby'), 'Dialog label id.').toBe(`${CLASS}-title-1`);
      expect(Array.from(dialog.children).map((child) => child.tagName), 'Sections.').toEqual([
        'HEADER',
        'DIV',
        'FOOTER',
      ]);
      expect(header.className, 'Header class.').toBe(`${CLASS}__header`);
      expect(header.firstChild.tagName, 'Title tag.').toBe('H2');
      expect(header.firstChild.className, 'Title class.').toBe(`${CLASS}__title`);
      expect(header.firstChild.id, 'Title id must label the dialog.').toBe(`${CLASS}-title-1`);
      expect(header.firstChild.textContent, 'Default title.').toBe('Edit image');
      expect(body.className, 'Body class.').toBe(`${CLASS}__body`);
      expect(body.firstChild, 'Body must hold the image.').toBe(image);
      expect(image.tagName, 'Image tag.').toBe('IMG');
      expect(image.className, 'Image class.').toBe(`${CLASS}__image`);
      expect(image.getAttribute('alt'), 'Image must be decorative.').toBe('');
      expect(image.getAttribute('src'), 'Image must load the object URL.').toBe('blob:filepond');
      expect(URL.createObjectURL, 'Object URL must wrap the file.').toHaveBeenCalledExactlyOnceWith(file);
      expect(footer.className, 'Footer class.').toBe(`${CLASS}__footer`);
      expect(toolbar.className, 'Toolbar class.').toBe(`${CLASS}__toolbar`);
      expect(Array.from(toolbar.children), 'Toolbar order.').toEqual([...tools, group]);
      expect(group.tagName, 'Ratios container tag.').toBe('DIV');
      expect(Array.from(group.children), 'Ratio buttons.').toEqual(ratios);
      expect(actions.className, 'Actions class.').toBe(`${CLASS}__actions`);
      expect(Array.from(actions.children), 'Actions order.').toEqual([cancel, apply]);
      expect(cancel.className, 'Cancel class.').toBe(`${CLASS}__button`);
      expect(apply.className, 'Apply class.').toBe(`${CLASS}__button ${CLASS}__button--primary`);
    });

    test('numbers the title of each dialog', async () => {
      const { module, controller } = await openEditor();

      module.openCropDialog(new Blob(['image']), module.createSettings({}), null, controller.signal);

      expect(Array.from(document.querySelectorAll('h2'), (title) => title.id)).toEqual([
        `${CLASS}-title-1`,
        `${CLASS}-title-2`,
      ]);
    });

    test('renders default labels and presets', async () => {
      const { apply, cancel, ratios, tools } = await openEditor();

      expect(cancel.textContent, 'Default cancel label.').toBe('Cancel');
      expect(apply.textContent, 'Default apply label.').toBe('Apply');
      expect(tools.map((button) => button.title), 'Default tool labels.').toEqual(TOOLS);
      expect(ratios.map((ratio) => ratio.textContent), 'Default presets.').toEqual([
        'Free',
        '1:1',
        '16:9',
        '4:3',
        '3:2',
      ]);
    });

    test('renders configured labels', async () => {
      const { apply, cancel, dialog, ratios } = await openEditor({
        aspectRatios: ['free'],
        labels: { apply: 'Aplicar', free: 'Libre', title: 'Recortar' },
      });

      expect(apply.textContent, 'Custom label must win.').toBe('Aplicar');
      expect(cancel.textContent, 'Missing labels keep defaults.').toBe('Cancel');
      expect(dialog.querySelector('h2').textContent, 'Custom title.').toBe('Recortar');
      expect(ratios[0].textContent, 'Free preset uses its label.').toBe('Libre');
    });

    test('renders icon tools with accessible labels', async () => {
      const { tools } = await openEditor({
        labels: {
          flipHorizontal: 'FH',
          flipVertical: 'FV',
          reset: 'R',
          rotateLeft: 'RL',
          rotateRight: 'RR',
          zoomIn: 'In',
          zoomOut: 'Out',
        },
      });

      expect(
        tools.map((button) => [
          button.tagName,
          button.type,
          button.title,
          button.getAttribute('aria-label'),
          button.innerHTML,
        ]),
      ).toEqual([
        ['BUTTON', 'button', 'Out', 'Out', ICONS.zoomOut],
        ['BUTTON', 'button', 'In', 'In', ICONS.zoomIn],
        ['BUTTON', 'button', 'RL', 'RL', ICONS.rotateLeft],
        ['BUTTON', 'button', 'RR', 'RR', ICONS.rotateRight],
        ['BUTTON', 'button', 'FH', 'FH', ICONS.flipHorizontal],
        ['BUTTON', 'button', 'FV', 'FV', ICONS.flipVertical],
        ['BUTTON', 'button', 'R', 'R', ICONS.reset],
      ]);
    });

    test('omits the rotate and flip buttons when rotateFlip is false', async () => {
      const { dialog, tools } = await openEditor({ rotateFlip: false });

      expect(tools.map((button) => button.title), 'Only zoom and reset tools.').toEqual(['Zoom out', 'Zoom in', 'Reset']);
      expect(dialog.querySelectorAll('svg').length, 'Only three icons.').toBe(3);
    });

    test('renders text buttons without icon attributes', async () => {
      const { apply, cancel, ratios } = await openEditor({ aspectRatios: ['1:1'] });

      [apply, cancel, ratios[0]].forEach((button) => {
        expect(button.type, 'Buttons must not submit forms.').toBe('button');
        expect(button.hasAttribute('title'), 'Text buttons have no title.').toBe(false);
        expect(button.hasAttribute('aria-label'), 'Text buttons have no aria-label.').toBe(false);
        expect(button.children.length, 'Text buttons have no icon.').toBe(0);
      });
      expect(ratios[0].className, 'Ratio class.').toBe(`${CLASS}__ratio`);
    });

    test('omits the ratios group without presets', async () => {
      const { dialog, tools } = await openEditor({ aspectRatios: [] });

      expect(dialog.querySelector(`.${CLASS}__ratios`), 'No preset group.').toBeNull();
      expect(Array.from(dialog.querySelector(`.${CLASS}__toolbar`).children), 'Only tools.').toEqual(tools);
    });

    test('labels presets that do not parse as free', async () => {
      const { ratios } = await openEditor({ aspectRatios: ['abc', 1.5] });

      expect(ratios.map((ratio) => ratio.textContent), 'Preset labels.').toEqual(['Free', '1.5']);
    });
  });

  describe('Cropper.js', () => {
    test('constructs the cropper once the image loads', async () => {
      const { image } = await openEditor({ aspectRatios: [], options: { background: false } });

      expect(cropper.instances.length, 'Cropper must wait for the image.').toBe(0);

      loadImage(image);
      loadImage(image);

      expect(cropper.instances.length, 'Load must be handled once.').toBe(1);
      expect(cropper.instances[0].element, 'Cropper must target the image.').toBe(image);
      expect(cropper.instances[0].options, 'Options must extend the template.').toEqual({
        background: false,
        template: expectedTemplate(),
      });
    });

    test('lets Cropper.js options override the template', async () => {
      const { image } = await openEditor({ options: { template: '<custom>' } });

      loadImage(image);

      expect(cropper.instances[0].options.template, 'Custom template must win.').toBe('<custom>');
    });

    test('skips the ready hook when Cropper.js exposes no image', async () => {
      cropper.image = null;

      const { image } = await openEditor({}, { rect: { x: 0, y: 0, width: 10, height: 10 }, aspectRatio: null });

      expect(() => loadImage(image)).not.toThrow();
    });
  });

  describe('aspect ratio presets', () => {
    test('uses the configured aspect ratio in the template and active preset', async () => {
      const { image, ratios } = await openEditor({ aspectRatio: '16:9', aspectRatios: ['free', '16:9'] });

      expect(pressed(ratios), 'Configured preset is active before load.').toEqual([
        ['Free', false, 'false'],
        ['16:9', true, 'true'],
      ]);

      loadImage(image);

      expect(cropper.instances[0].options.template, 'Template ratio.').toBe(expectedTemplate(16 / 9));
    });

    test('activates the free preset by default', async () => {
      const { ratios } = await openEditor({ aspectRatios: ['free', '1:1'] });

      expect(pressed(ratios)).toEqual([
        ['Free', true, 'true'],
        ['1:1', false, 'false'],
      ]);
    });

    test('activates no preset when the initial ratio is not listed', async () => {
      const { ratios } = await openEditor({ aspectRatio: '2:1', aspectRatios: ['free', '1:1'] });

      expect(pressed(ratios), 'No preset matches.').toEqual([
        ['Free', false, 'false'],
        ['1:1', false, 'false'],
      ]);
    });

    test('applies a fixed preset to the selection', async () => {
      const { image, ratios } = await openEditor({ aspectRatios: ['free', '16:9'] });

      loadImage(image);
      ratios[1].click();

      expect(cropper.selection.aspectRatio, 'Selection ratio.').toBe(16 / 9);
      expect(cropper.selection.$change).toHaveBeenCalledExactlyOnceWith(150, 50, 300, 168.75, 16 / 9, true);
      expect(cropper.selection.$center, 'Selection must be centered.').toHaveBeenCalledOnce();
      expect(pressed(ratios), 'Clicked preset is active.').toEqual([
        ['Free', false, 'false'],
        ['16:9', true, 'true'],
      ]);
    });

    test('shrinks a preset that would overflow the canvas', async () => {
      const { image, ratios } = await openEditor({ aspectRatios: ['1:2'] });

      loadImage(image);
      ratios[0].click();

      expect(cropper.selection.$change).toHaveBeenCalledExactlyOnceWith(150, 50, 160, 320, 0.5, true);
    });

    test('keeps a preset that exactly fills the canvas height', async () => {
      cropper.selection = new FakeSelection({ parentHeight: 300 });

      const { image, ratios } = await openEditor({ aspectRatios: ['1:1'] });

      loadImage(image);
      ratios[0].click();

      expect(cropper.selection.$change).toHaveBeenCalledExactlyOnceWith(150, 50, 300, 300, 1, true);
    });

    test('skips the overflow check for a detached selection', async () => {
      cropper.selection = new FakeSelection({ parentHeight: null });

      const { image, ratios } = await openEditor({ aspectRatios: ['1:2'] });

      loadImage(image);
      ratios[0].click();

      expect(cropper.selection.$change).toHaveBeenCalledExactlyOnceWith(150, 50, 300, 600, 0.5, true);
    });

    test('releases the ratio for a free preset', async () => {
      const { image, ratios } = await openEditor({ aspectRatio: '1:1', aspectRatios: ['free', '1:1'] });

      loadImage(image);
      ratios[0].click();

      expect(cropper.selection.aspectRatio, 'Free selection ratio.').toBeNaN();
      expect(cropper.selection.$change).toHaveBeenCalledExactlyOnceWith(150, 50, 300, 300, NaN, true);
      expect(pressed(ratios)).toEqual([
        ['Free', true, 'true'],
        ['1:1', false, 'false'],
      ]);
    });

    test('remembers a preset chosen before the image loads', async () => {
      const { image, ratios } = await openEditor({ aspectRatios: ['free', '4:3'] });

      ratios[1].click();

      expect(cropper.selection.$change, 'No selection exists yet.').not.toHaveBeenCalled();

      loadImage(image);

      expect(cropper.instances[0].options.template, 'Template uses the chosen preset.').toBe(expectedTemplate(4 / 3));
    });

    test('ignores presets when Cropper.js exposes no selection', async () => {
      cropper.selection = null;

      const { image, ratios } = await openEditor({ aspectRatios: ['1:1'] });

      loadImage(image);

      expect(() => ratios[0].click()).not.toThrow();
      expect(pressed(ratios)).toEqual([['1:1', true, 'true']]);
    });
  });

  describe('zoom', () => {
    test('zooms the image in and out', async () => {
      const { image, tools } = await openEditor();

      loadImage(image);
      tools[0].click();
      tools[1].click();
      tools[1].click();

      expect(cropper.image.$zoom.mock.calls).toEqual([[-0.1], [0.1], [0.1]]);
    });

    test('ignores zoom before the cropper exists', async () => {
      const { tools } = await openEditor();

      tools[0].click();
      tools[1].click();

      expect(cropper.image.$zoom).not.toHaveBeenCalled();
    });

    test('ignores zoom when Cropper.js exposes no image', async () => {
      cropper.image = null;

      const { image, tools } = await openEditor();

      loadImage(image);

      expect(() => tools[1].click()).not.toThrow();
    });
  });

  describe('restore', () => {
    test('restores a previous crop rectangle and ratio', async () => {
      const { image, ratios } = await openEditor(
        { aspectRatio: '1:1', aspectRatios: ['free', '1:1', '16:9'] },
        { rect: { x: 300, y: 100, width: 600, height: 336 }, aspectRatio: 16 / 9 },
      );

      expect(pressed(ratios).map(([, active]) => active), 'Stored preset is active.').toEqual([false, false, true]);

      loadImage(image);

      expect(cropper.instances[0].options.template, 'Template uses the stored preset.').toBe(expectedTemplate(16 / 9));
      expect(cropper.selection.$change, 'Restore waits for the image.').not.toHaveBeenCalled();

      cropper.image.ready();

      expect(cropper.selection.$change).toHaveBeenCalledExactlyOnceWith(150, 50, 300, 168, 16 / 9, true);
    });

    test('restores a free stored ratio over the configured one', async () => {
      const { image } = await openEditor(
        { aspectRatio: '1:1' },
        { rect: { x: 300, y: 100, width: 600, height: 600 }, aspectRatio: null },
      );

      loadImage(image);
      cropper.image.ready();

      expect(cropper.instances[0].options.template).toBe(expectedTemplate());
      expect(cropper.selection.$change).toHaveBeenCalledExactlyOnceWith(150, 50, 300, 300, NaN, true);
    });

    test('skips the restore without a previous rectangle', async () => {
      const { image } = await openEditor({ aspectRatio: '1:1' }, { aspectRatio: 1 });

      loadImage(image);
      cropper.image.ready();

      expect(cropper.selection.$change).not.toHaveBeenCalled();
    });

    test('skips the restore when Cropper.js exposes no selection', async () => {
      cropper.selection = null;

      const { image } = await openEditor({}, { rect: { x: 0, y: 0, width: 10, height: 10 }, aspectRatio: null });

      loadImage(image);

      expect(() => cropper.image.ready()).not.toThrow();
    });
  });

  describe('closing', () => {
    test('applies the crop in source pixels and closes', async () => {
      const { apply, dialog, image, outcome, ratios } = await openEditor({ aspectRatios: ['free', '1:1'] });

      loadImage(image);
      ratios[1].click();
      apply.click();
      await flush();

      expect(outcome.value).toEqual({ rect: { x: 300, y: 100, width: 600, height: 600 }, aspectRatio: 1 });
      expect(cropper.instances[0].destroy, 'Cropper must be destroyed.').toHaveBeenCalledOnce();
      expect(URL.revokeObjectURL, 'Object URL must be released.').toHaveBeenCalledExactlyOnceWith('blob:filepond');
      expect(dialog.close, 'Dialog must be closed.').toHaveBeenCalledOnce();
      expect(dialog.isConnected, 'Dialog must be removed.').toBe(false);
    });

    test('keeps the ratio of a fixed preset for a selection past the image', async () => {
      cropper.selection = new FakeSelection({ y: -100 });

      const { apply, image, outcome } = await openEditor({ aspectRatio: '1:1', aspectRatios: ['1:1'] });

      loadImage(image);
      apply.click();
      await flush();

      expect(outcome.value).toEqual({ rect: { x: 400, y: 0, width: 400, height: 400 }, aspectRatio: 1 });
    });

    test('applies a free crop', async () => {
      const { apply, image, outcome } = await openEditor({ aspectRatios: [] });

      loadImage(image);
      apply.click();
      await flush();

      expect(outcome.value).toEqual({ rect: { x: 300, y: 100, width: 600, height: 600 }, aspectRatio: null });
    });

    test.each([
      ['width', { width: 0 }],
      ['height', { height: 0 }],
    ])('keeps the dialog open for a selection without %s', async (_label, size) => {
      cropper.selection = new FakeSelection(size);

      const { apply, dialog, image, outcome } = await openEditor();

      loadImage(image);
      apply.click();
      await flush();

      expect(outcome.settled, 'Nothing must be applied.').toBe(false);
      expect(dialog.isConnected, 'Dialog must stay open.').toBe(true);
    });

    test('ignores apply before the cropper exists', async () => {
      const { apply, dialog, outcome } = await openEditor();

      apply.click();
      await flush();

      expect(outcome.settled).toBe(false);
      expect(dialog.isConnected).toBe(true);
    });

    test.each([
      ['no image', 'image'],
      ['no selection', 'selection'],
    ])('ignores apply when Cropper.js exposes %s', async (_label, key) => {
      cropper[key] = null;

      const { apply, image, outcome } = await openEditor();

      loadImage(image);
      apply.click();
      await flush();

      expect(outcome.settled).toBe(false);
    });

    test('clears the crop with reset', async () => {
      const { dialog, image, outcome, tools } = await openEditor(
        {},
        { rect: { x: 0, y: 0, width: 10, height: 10 }, aspectRatio: null },
      );

      loadImage(image);
      tool(tools, 'Reset').click();
      await flush();

      expect(outcome).toEqual({ settled: true, value: null });
      expect(dialog.isConnected).toBe(false);
    });

    test('cancels from the cancel button', async () => {
      const { cancel, dialog, outcome } = await openEditor();

      cancel.click();
      await flush();

      expect(outcome).toEqual({ settled: true, value: undefined });
      expect(dialog.isConnected).toBe(false);
      expect(URL.revokeObjectURL).toHaveBeenCalledOnce();
    });

    test('cancels from the dialog cancel event', async () => {
      const { dialog, outcome } = await openEditor();
      const event = new Event('cancel', { cancelable: true });

      dialog.dispatchEvent(event);
      await flush();

      expect(event.defaultPrevented, 'Native close must be prevented.').toBe(true);
      expect(outcome).toEqual({ settled: true, value: undefined });
      expect(dialog.isConnected).toBe(false);
    });

    test('cancels when the image fails to load', async () => {
      const { dialog, image, outcome } = await openEditor();

      image.dispatchEvent(new Event('error'));
      await flush();

      expect(outcome).toEqual({ settled: true, value: undefined });
      expect(dialog.isConnected).toBe(false);
    });

    test('rejects with the abort reason', async () => {
      const { controller, dialog, image, outcome } = await openEditor();
      const reason = new Error('aborted');

      loadImage(image);
      controller.abort(reason);
      await flush();

      expect(outcome).toEqual({ error: reason, settled: true });
      expect(cropper.instances[0].destroy).toHaveBeenCalledOnce();
      expect(dialog.isConnected).toBe(false);
    });

    test('stops listening once closed', async () => {
      const { apply, cancel, controller, dialog, image, outcome, tools } = await openEditor();

      cancel.click();
      loadImage(image);
      image.dispatchEvent(new Event('error'));
      tools[1].click();
      apply.click();
      dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
      controller.abort();
      await flush();

      expect(outcome).toEqual({ settled: true, value: undefined });
      expect(cropper.instances.length, 'A late load must not construct Cropper.js.').toBe(0);
      expect(URL.revokeObjectURL, 'Cleanup must run once.').toHaveBeenCalledOnce();
      expect(dialog.close, 'Close must run once.').toHaveBeenCalledOnce();
    });
  });

  describe('focus', () => {
    /**
     * Builds a host element of the page with an edit button in its shadow root, as the `<file-pond>` element holds one,
     * and focuses the button.
     */
    function focusOpener() {
      const host = document.createElement('div');

      host.tabIndex = -1;
      document.body.append(host);

      const button = document.createElement('button');

      host.attachShadow({ mode: 'open' }).append(button);
      button.focus();

      return { button, host };
    }

    /**
     * Opens the editor from the focused element, then moves the focus into the dialog and disables the opener, as the
     * browser and FilePond do while the editor runs.
     */
    async function openFrom(opener) {
      const editor = await openEditor();

      editor.cancel.focus();
      opener.disabled = true;

      return editor;
    }

    test.each([
      ['apply', ({ apply, image }) => {
        loadImage(image);
        apply.click();
      }],
      ['reset', ({ image, tools }) => {
        loadImage(image);
        tool(tools, 'Reset').click();
      }],
      ['cancel', ({ cancel }) => cancel.click()],
      ['Escape', ({ dialog }) => dialog.dispatchEvent(new Event('cancel', { cancelable: true }))],
      ['an image error', ({ image }) => image.dispatchEvent(new Event('error'))],
      ['an abort', ({ controller }) => controller.abort()],
    ])('returns the focus to the control that opened the editor after %s', async (_label, close) => {
      const { button, host } = focusOpener();
      const editor = await openFrom(button);
      const focus = vi.spyOn(button, 'focus');

      close(editor);

      expect(document.activeElement, 'The focus falls to the body with the dialog.').toBe(document.body);

      queueMicrotask(() => {
        button.disabled = false;
      });
      await flush();

      expect(focus, 'The page must not scroll.').toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
      expect(host.shadowRoot.activeElement, 'The control has the focus again.').toBe(button);
      expect(document.activeElement).toBe(host);
    });

    test('focuses the element of the page when the control stays disabled', async () => {
      const { button, host } = focusOpener();
      const { cancel } = await openFrom(button);
      const focus = vi.spyOn(host, 'focus');

      cancel.click();
      await flush();

      expect(focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
      expect(document.activeElement).toBe(host);
      expect(host.shadowRoot.activeElement, 'The disabled control has no focus.').toBeNull();
    });

    test('focuses the element of the page when the control left it', async () => {
      const { button, host } = focusOpener();
      const { cancel } = await openFrom(button);

      button.remove();
      cancel.click();
      await flush();

      expect(document.activeElement).toBe(host);
    });

    test('returns the focus to a control of the page without a shadow root', async () => {
      const button = document.createElement('button');

      document.body.append(button);
      button.focus();

      const { cancel } = await openFrom(button);

      queueMicrotask(() => {
        button.disabled = false;
      });
      cancel.click();
      await flush();

      expect(document.activeElement).toBe(button);
    });

    test('moves no focus when the element left the page while the editor was open', async () => {
      const { button, host } = focusOpener();
      const { cancel } = await openFrom(button);
      const focus = vi.spyOn(HTMLElement.prototype, 'focus');

      host.remove();
      button.disabled = false;
      cancel.click();
      await flush();

      expect(focus, 'A widget destroyed or replaced keeps no focus.').not.toHaveBeenCalled();
      expect(document.activeElement).toBe(document.body);
    });

    test('moves no focus when nothing had the focus', async () => {
      const { cancel } = await openEditor();
      const focus = vi.spyOn(HTMLElement.prototype, 'focus');

      cancel.click();
      await flush();

      expect(focus).not.toHaveBeenCalled();
    });

    test('leaves the focus where the page moved it after the editor closed', async () => {
      const { button } = focusOpener();
      const { cancel } = await openFrom(button);
      const field = document.createElement('input');

      document.body.append(field);
      button.disabled = false;
      cancel.click();
      field.focus();

      const focus = vi.spyOn(button, 'focus');

      await flush();

      expect(focus).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(field);
    });

    test('finds the focused element inside nested shadow roots', async () => {
      const { focusedElement } = await load();
      const { host } = focusOpener();
      const inner = document.createElement('div');
      const button = document.createElement('button');

      host.shadowRoot.append(inner);
      inner.attachShadow({ mode: 'open' }).append(button);

      expect(focusedElement(), 'Nothing in the nested root has the focus yet.').toBe(host.shadowRoot.firstChild);

      button.focus();

      expect(focusedElement()).toBe(button);

      button.blur();

      expect(focusedElement(), 'The body counts as no focus.').toBeNull();
    });
  });
});
