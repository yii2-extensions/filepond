/**
 * Cropper.js image editor for FilePond 5, exposed as the `CropperTransform` extension.
 *
 * The extension takes the `editMedia` action, so the edit button of the entry image view opens a native `<dialog>`
 * with a Cropper.js 2 canvas. The chosen rectangle is stored in source image pixels as `entry.state.crop`
 * (`{ rect: { x, y, width, height }, aspectRatio }`); the file itself is never changed, the server crops it.
 */
import Cropper from 'cropperjs';
import { createTransformExtension } from 'filepond';

const CLASS = 'yii2-filepond-cropper';
// Stryker disable next-line StringLiteral: any non-numeric preset, including an empty string, is a free selection.
export const DEFAULT_ASPECT_RATIOS = ['free', '1:1', '16:9', '4:3', '3:2'];
export const DEFAULT_LABELS = {
  apply: 'Apply',
  cancel: 'Cancel',
  free: 'Free',
  reset: 'Reset',
  title: 'Edit image',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
};
const ICONS = {
  reset:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="1 4 1 10 7 10"></polyline>'
    + '<path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>',
  zoomIn:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle>'
    + '<line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line>'
    + '<line x1="8" y1="11" x2="14" y2="11"></line></svg>',
  zoomOut:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle>'
    + '<line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>',
};
const RESIZE_HANDLES = ['n', 'e', 's', 'w', 'ne', 'nw', 'se', 'sw'];
const ZOOM_STEP = 0.1;

let dialogCount = 0;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/**
 * Parses an aspect ratio given as a positive number or a `width:height` string; anything else, such as the `free`
 * keyword, means a free selection.
 *
 * @param {*} value Aspect ratio.
 * @returns {number|null} Width divided by height, or `null` for a free selection.
 */
export function parseAspectRatio(value) {
  if (typeof value === 'number') {
    return value > 0 && Number.isFinite(value) ? value : null;
  }

  if (typeof value !== 'string') {
    return null;
  }

  const parts = value.split(':').map(Number);

  if (parts.length === 2 && parts[0] > 0 && parts[1] > 0) {
    return parts[0] / parts[1];
  }

  const ratio = Number(value);

  return ratio > 0 && Number.isFinite(ratio) ? ratio : null;
}

function createTemplate(aspectRatio) {
  const ratio = aspectRatio === null ? '' : ` aspect-ratio="${aspectRatio}"`;
  const handles = RESIZE_HANDLES
    .map((direction) => `<cropper-handle action="${direction}-resize"></cropper-handle>`)
    .join('');

  return '<cropper-canvas background>'
    + '<cropper-image scalable translatable initial-fit="contain"></cropper-image>'
    + '<cropper-shade hidden></cropper-shade>'
    + '<cropper-handle action="select" plain></cropper-handle>'
    + `<cropper-selection initial-coverage="0.8" movable resizable precise${ratio}>`
    + '<cropper-grid role="grid" covered></cropper-grid>'
    + '<cropper-crosshair centered></cropper-crosshair>'
    + '<cropper-handle action="move" theme-color="rgba(255, 255, 255, 0.35)"></cropper-handle>'
    + handles
    + '</cropper-selection>'
    + '</cropper-canvas>';
}

function createElement(tag, className) {
  const element = document.createElement(tag);

  element.className = className;

  return element;
}

function createButton(className, label, icon) {
  const button = createElement('button', className);

  button.type = 'button';

  if (icon === undefined) {
    button.textContent = label;
  } else {
    button.innerHTML = icon;
    button.title = label;
    button.setAttribute('aria-label', label);
  }

  return button;
}

/**
 * Returns the largest rectangle with the given aspect ratio inside a rectangle, centered on it.
 *
 * @param {{x: number, y: number, width: number, height: number}} rect Rectangle to fit into.
 * @param {number} aspectRatio Width divided by height.
 * @returns {{x: number, y: number, width: number, height: number}} Fitted rectangle.
 */
function fitAspectRatio({ x, y, width, height }, aspectRatio) {
  const fittedWidth = Math.min(width, height * aspectRatio);
  const fittedHeight = Math.min(height, width / aspectRatio);

  return {
    x: x + (width - fittedWidth) / 2,
    y: y + (height - fittedHeight) / 2,
    width: fittedWidth,
    height: fittedHeight,
  };
}

/**
 * Converts a selection expressed in canvas pixels into source image pixels.
 *
 * Cropper.js applies the image transform around the image center, so the inverse maps canvas coordinates back to
 * natural pixels. Rotation and skew are disabled in the template, which keeps the result a rectangle. Each edge is
 * clamped on its own, so a selection that extends past the image, for example after zooming out, keeps only the
 * overlapping area. With a fixed aspect ratio, that area is then reduced to the largest rectangle with the ratio,
 * centered on it, so the crop keeps the ratio of the preset.
 *
 * @param {{x: number, y: number, width: number, height: number}} selection Cropper.js selection.
 * @param {Object} cropperImage Cropper.js image element.
 * @param {number|null} [aspectRatio] Active preset as width divided by height, or `null` for a free selection.
 * @returns {{x: number, y: number, width: number, height: number}} Rectangle in whole source pixels.
 */
export function toSourceRectangle(selection, cropperImage, aspectRatio = null) {
  const { naturalHeight, naturalWidth } = cropperImage.$image;
  const [a, , , d, e, f] = cropperImage.$getTransform();
  const centerX = naturalWidth / 2;
  const centerY = naturalHeight / 2;
  const left = (selection.x - e - centerX) / a + centerX;
  const top = (selection.y - f - centerY) / d + centerY;
  const x = clamp(left, 0, naturalWidth);
  const y = clamp(top, 0, naturalHeight);
  const overlap = {
    x,
    y,
    width: clamp(left + selection.width / a, 0, naturalWidth) - x,
    height: clamp(top + selection.height / d, 0, naturalHeight) - y,
  };
  const rect = aspectRatio === null ? overlap : fitAspectRatio(overlap, aspectRatio);

  return {
    x: Math.round(rect.x),
    y: Math.round(rect.y),
    width: Math.round(rect.width),
    height: Math.round(rect.height),
  };
}

/**
 * Converts a source image rectangle into canvas pixels for the current image transform.
 *
 * @param {{x: number, y: number, width: number, height: number}} rect Rectangle in source pixels.
 * @param {Object} cropperImage Cropper.js image element.
 * @returns {{x: number, y: number, width: number, height: number}} Rectangle in canvas pixels.
 */
export function toCanvasRectangle(rect, cropperImage) {
  const image = cropperImage.$image;
  const [a, , , d, e, f] = cropperImage.$getTransform();
  const centerX = image.naturalWidth / 2;
  const centerY = image.naturalHeight / 2;

  return {
    x: a * (rect.x - centerX) + centerX + e,
    y: d * (rect.y - centerY) + centerY + f,
    width: rect.width * a,
    height: rect.height * d,
  };
}

/**
 * Opens the crop dialog for an image file.
 *
 * Apply resolves the crop `{ rect, aspectRatio }`, where `aspectRatio` is the active preset (width divided by height)
 * or `null` for a free selection. Reset resolves `null`, which clears a stored crop. Cancel, Escape and an image that
 * fails to load resolve `undefined`. Aborting `signal` closes the dialog and rejects with the abort reason.
 *
 * @param {Blob} file Image to edit.
 * @param {{aspectRatio: *, aspectRatios: Array, labels: Object, options: Object}} settings Editor settings.
 * @param {{rect: Object, aspectRatio: number|null}|null} previousCrop Crop to restore.
 * @param {AbortSignal} signal Aborts the editing session.
 * @returns {Promise<Object|null|undefined>} Crop, `null` or `undefined`.
 */
export function openCropDialog(file, settings, previousCrop, signal) {
  return new Promise((resolve, reject) => {
    const { labels } = settings;
    const previousRect = previousCrop?.rect ?? null;
    const objectUrl = URL.createObjectURL(file);
    const listeners = new AbortController();
    const titleId = `${CLASS}-title-${++dialogCount}`;
    const dialog = createElement('dialog', CLASS);
    const header = createElement('header', `${CLASS}__header`);
    const title = createElement('h2', `${CLASS}__title`);
    const body = createElement('div', `${CLASS}__body`);
    const image = createElement('img', `${CLASS}__image`);
    const footer = createElement('footer', `${CLASS}__footer`);
    const toolbar = createElement('div', `${CLASS}__toolbar`);
    const ratios = createElement('div', `${CLASS}__ratios`);
    const actions = createElement('div', `${CLASS}__actions`);
    const zoomOut = createButton(`${CLASS}__tool`, labels.zoomOut, ICONS.zoomOut);
    const zoomIn = createButton(`${CLASS}__tool`, labels.zoomIn, ICONS.zoomIn);
    const reset = createButton(`${CLASS}__tool`, labels.reset, ICONS.reset);
    const cancel = createButton(`${CLASS}__button`, labels.cancel);
    const apply = createButton(`${CLASS}__button ${CLASS}__button--primary`, labels.apply);
    const ratioButtons = [];
    let activeRatio = parseAspectRatio(previousCrop === null ? settings.aspectRatio : previousCrop.aspectRatio);
    let cropper = null;

    const listen = (target, type, handler, once = false) => {
      target.addEventListener(type, handler, { once, signal: listeners.signal });
    };
    const getImage = () => (cropper === null ? null : cropper.getCropperImage());
    const getSelection = () => (cropper === null ? null : cropper.getCropperSelection());

    const activateRatio = (active) => {
      ratioButtons.forEach((entry) => {
        entry.button.classList.toggle('is-active', entry === active);
        entry.button.setAttribute('aria-pressed', entry === active ? 'true' : 'false');
      });
    };

    const applyRatio = (ratio) => {
      const selection = getSelection();

      if (selection === null) {
        return;
      }

      const aspectRatio = ratio === null ? NaN : ratio;
      let { width, height } = selection;

      if (ratio !== null) {
        height = width / ratio;

        if (selection.parentElement !== null && height > selection.parentElement.offsetHeight) {
          height = selection.parentElement.offsetHeight * 0.8;
          width = height * ratio;
        }
      }

      selection.aspectRatio = aspectRatio;
      selection.$change(selection.x, selection.y, width, height, aspectRatio, true);
      selection.$center();
    };

    const restoreSelection = (cropperImage) => {
      const selection = getSelection();

      if (previousRect === null || selection === null) {
        return;
      }

      const rect = toCanvasRectangle(previousRect, cropperImage);

      selection.$change(rect.x, rect.y, rect.width, rect.height, activeRatio === null ? NaN : activeRatio, true);
    };

    const close = () => {
      listeners.abort();

      if (cropper !== null) {
        cropper.destroy();
      }

      URL.revokeObjectURL(objectUrl);
      dialog.close();
      dialog.remove();
    };

    const finish = (result) => {
      close();
      resolve(result);
    };

    const confirm = () => {
      const cropperImage = getImage();
      const selection = getSelection();

      if (cropperImage === null || selection === null) {
        return;
      }

      const rect = toSourceRectangle(selection, cropperImage, activeRatio);

      if (rect.width === 0 || rect.height === 0) {
        return;
      }

      finish({ rect, aspectRatio: activeRatio });
    };

    const initializeCropper = () => {
      cropper = new Cropper(image, { template: createTemplate(activeRatio), ...settings.options });

      const cropperImage = getImage();

      if (cropperImage !== null) {
        cropperImage.$ready(() => {
          restoreSelection(cropperImage);
        });
      }
    };

    const zoom = (step) => {
      const cropperImage = getImage();

      if (cropperImage !== null) {
        cropperImage.$zoom(step);
      }
    };

    settings.aspectRatios.forEach((value) => {
      const ratio = parseAspectRatio(value);
      const button = createButton(`${CLASS}__ratio`, ratio === null ? labels.free : String(value));
      const entry = { button, ratio };

      listen(button, 'click', () => {
        activeRatio = ratio;
        applyRatio(ratio);
        activateRatio(entry);
      });
      ratioButtons.push(entry);
      ratios.appendChild(button);
    });

    activateRatio(ratioButtons.find((entry) => entry.ratio === activeRatio));
    title.id = titleId;
    title.textContent = labels.title;
    image.alt = '';
    listen(image, 'load', initializeCropper, true);
    listen(image, 'error', () => finish(undefined));
    listen(zoomOut, 'click', () => zoom(-ZOOM_STEP));
    listen(zoomIn, 'click', () => zoom(ZOOM_STEP));
    listen(reset, 'click', () => finish(null));
    listen(cancel, 'click', () => finish(undefined));
    listen(apply, 'click', confirm);
    listen(dialog, 'cancel', (event) => {
      event.preventDefault();
      finish(undefined);
    });
    listen(signal, 'abort', () => {
      close();
      reject(signal.reason);
    });

    header.appendChild(title);
    body.appendChild(image);
    toolbar.append(zoomOut, zoomIn, reset);

    if (ratioButtons.length > 0) {
      toolbar.appendChild(ratios);
    }

    actions.append(cancel, apply);
    footer.append(toolbar, actions);
    dialog.append(header, body, footer);
    dialog.setAttribute('aria-labelledby', titleId);
    document.body.appendChild(dialog);
    dialog.showModal();
    image.src = objectUrl;
  });
}

/**
 * Normalizes the extension props into editor settings, falling back to the defaults for missing values.
 *
 * @param {Object} props `CropperTransform` props.
 * @returns {{aspectRatio: *, aspectRatios: Array, labels: Object, options: Object}} Editor settings.
 */
export function createSettings(props) {
  return {
    aspectRatio: props.aspectRatio,
    aspectRatios: Array.isArray(props.aspectRatios) ? props.aspectRatios : DEFAULT_ASPECT_RATIOS,
    labels: { ...DEFAULT_LABELS, ...props.labels },
    options: { ...props.options },
  };
}

/**
 * Returns whether the file is an image the browser can show in the editor (vector images are excluded).
 *
 * @param {*} file Entry file.
 * @returns {boolean} Whether the entry can be cropped.
 */
export function isCroppable(file) {
  return file instanceof Blob && /^image\/(?!svg)/.test(file.type);
}

/**
 * FilePond transform extension that edits the crop rectangle of image entries.
 *
 * Props: `aspectRatio` (initial preset), `aspectRatios` (preset buttons), `labels`, `options` (Cropper.js options) and
 * `openEditor` (editor function, `openCropDialog` by default). The transform never returns a file.
 */
export const CropperTransform = createTransformExtension({
  name: 'CropperTransform',
  props: {
    actionTransform: 'editMedia',
    aspectRatio: null,
    aspectRatios: DEFAULT_ASPECT_RATIOS,
    labels: {},
    options: {},
    openEditor: openCropDialog,
  },
  factory: ({ props }, { updateEntry }) => ({
    canTransformEntry: (entry) => isCroppable(entry.file),
    transformEntry: async (entry, { signal }) => {
      const crop = await props.openEditor(entry.file, createSettings(props), entry.state.crop ?? null, signal);

      if (crop !== undefined) {
        updateEntry(entry, { state: { crop } });
      }

      return null;
    },
  }),
});
