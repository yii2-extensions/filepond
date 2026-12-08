/**
 * Cropper.js image editor for FilePond 5, exposed as the `CropperTransform` extension.
 *
 * The extension takes the `editMedia` action, so the edit button of the entry image view opens a native `<dialog>`
 * with a Cropper.js 2 canvas. The editor stores the crop state as `entry.state.crop`; the file itself is never
 * changed, the server crops it. The state is `{ rect: { x, y, width, height }, aspectRatio }`, plus `rotate`, `flipX`
 * and `flipY` when the rotate and flip buttons left the image in another orientation. It describes the image as the
 * editor shows it: the file as the browser shows it, which applies the EXIF orientation of a JPEG, mirrored left to
 * right when `flipX` is `true`, then top to bottom when `flipY` is `true`, then rotated clockwise by `rotate` degrees
 * (`0`, `90`, `180` or `270`); `rect` is in pixels of that image. When the dialog closes, the focus goes back to the
 * edit button, or to the widget.
 */
import Cropper from 'cropperjs';
import { createTransformExtension } from 'filepond';

const CLASS = 'yii2-filepond-cropper';
// Stryker disable next-line StringLiteral: any non-numeric preset, including an empty string, is a free selection.
export const DEFAULT_ASPECT_RATIOS = ['free', '1:1', '16:9', '4:3', '3:2'];
export const DEFAULT_LABELS = {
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
};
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
 * Share of the shown image that a new selection covers, centered on it.
 */
const INITIAL_COVERAGE = 0.8;
const RESIZE_HANDLES = ['n', 'e', 's', 'w', 'ne', 'nw', 'se', 'sw'];
const ZOOM_STEP = 0.1;

let dialogCount = 0;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/**
 * Returns the orientation a crop state stores: its clockwise `rotate` in degrees and its `flipX` and `flipY` mirrors.
 * A state without them, or no state, shows the image as it is.
 *
 * @param {{rotate?: number, flipX?: boolean, flipY?: boolean}|null} crop Crop state.
 * @returns {{rotate: number, flipX: boolean, flipY: boolean}} Orientation.
 */
export function toOrientation(crop) {
  return { rotate: crop?.rotate ?? 0, flipX: crop?.flipX ?? false, flipY: crop?.flipY ?? false };
}

/**
 * Returns whether an orientation shows the image as it is, without rotation or mirror.
 *
 * @param {{rotate: number, flipX: boolean, flipY: boolean}} orientation Orientation.
 * @returns {boolean} Whether the image is upright.
 */
export function isUpright({ rotate, flipX, flipY }) {
  return rotate === 0 && !flipX && !flipY;
}

/**
 * Returns the orientation after a quarter turn of the shown image.
 *
 * @param {{rotate: number, flipX: boolean, flipY: boolean}} orientation Current orientation.
 * @param {number} degrees `90` to turn clockwise, `-90` to turn counterclockwise.
 * @returns {{rotate: number, flipX: boolean, flipY: boolean}} Orientation after the turn.
 */
export function turnOrientation({ rotate, flipX, flipY }, degrees) {
  return { rotate: (rotate + degrees + 360) % 360, flipX, flipY };
}

/**
 * Returns the orientation after mirroring the shown image. The state applies its mirrors before its rotation, and a
 * mirror after a rotation equals that mirror before the opposite rotation, so the rotation is reversed. Both mirrors
 * together equal a half turn and are stored as one.
 *
 * @param {{rotate: number, flipX: boolean, flipY: boolean}} orientation Current orientation.
 * @param {boolean} horizontal `true` to mirror left to right, `false` to mirror top to bottom.
 * @returns {{rotate: number, flipX: boolean, flipY: boolean}} Orientation after the mirror.
 */
export function mirrorOrientation({ rotate, flipX, flipY }, horizontal) {
  const nextX = horizontal ? !flipX : flipX;
  const nextY = horizontal ? flipY : !flipY;
  const reversed = (360 - rotate) % 360;

  if (nextX && nextY) {
    return { rotate: (reversed + 180) % 360, flipX: false, flipY: false };
  }

  return { rotate: reversed, flipX: nextX, flipY: nextY };
}

/**
 * Returns the linear part `[a, b, c, d]` of the CSS matrix that shows an image in an orientation: mirrored by `flipX`
 * and `flipY`, then turned clockwise by `rotate`.
 *
 * @param {{rotate: number, flipX: boolean, flipY: boolean}} orientation Orientation.
 * @returns {number[]} Matrix entries without scale or translation.
 */
export function toOrientationMatrix({ rotate, flipX, flipY }) {
  const x = flipX ? -1 : 1;
  const y = flipY ? -1 : 1;

  return {
    0: [x, 0, 0, y],
    90: [0, x, -y, 0],
    180: [-x, 0, 0, -y],
    270: [0, -x, y, 0],
  }[rotate];
}

/**
 * Returns where Cropper.js shows the image on the canvas. Cropper.js places the image at the canvas origin and
 * transforms it around its center; with a right-angle rotation and mirrors the shown image is an upright rectangle, so
 * its pixels map to canvas pixels by one scale and one offset per axis.
 *
 * @param {Object} cropperImage Cropper.js image element.
 * @returns {{x: number, y: number, width: number, height: number, scaleX: number, scaleY: number}} Canvas position
 * of the top-left corner of the shown image, its size in image pixels after the rotation, and the canvas pixels per
 * image pixel along each canvas axis.
 */
function toImageFrame(cropperImage) {
  const { naturalHeight, naturalWidth } = cropperImage.$image;
  const [a, b, c, d, e, f] = cropperImage.$getTransform();
  const quarterTurn = a === 0;
  const width = quarterTurn ? naturalHeight : naturalWidth;
  const height = quarterTurn ? naturalWidth : naturalHeight;
  const scaleX = Math.hypot(a, c);
  const scaleY = Math.hypot(b, d);

  return {
    x: (naturalWidth - width * scaleX) / 2 + e,
    y: (naturalHeight - height * scaleY) / 2 + f,
    width,
    height,
    scaleX,
    scaleY,
  };
}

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
    + `<cropper-selection initial-coverage="${INITIAL_COVERAGE}" movable resizable precise${ratio}>`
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
 * Converts a selection expressed in canvas pixels into pixels of the shown image: the source image after the mirrors
 * and the rotation the editor applied.
 *
 * The image only turns in right angles and is never skewed, so the shown image is an upright rectangle and the result
 * is a rectangle too. Each edge is clamped on its own, so a selection that extends past the image, for example after
 * zooming out, keeps only the overlapping area. With a fixed aspect ratio, that area is then reduced to the largest
 * rectangle with the ratio, centered on it, so the crop keeps the ratio of the preset.
 *
 * @param {{x: number, y: number, width: number, height: number}} selection Cropper.js selection.
 * @param {Object} cropperImage Cropper.js image element.
 * @param {number|null} [aspectRatio] Active preset as width divided by height, or `null` for a free selection.
 * @returns {{x: number, y: number, width: number, height: number}} Rectangle in whole pixels of the shown image.
 */
export function toSourceRectangle(selection, cropperImage, aspectRatio = null) {
  const frame = toImageFrame(cropperImage);
  const left = (selection.x - frame.x) / frame.scaleX;
  const top = (selection.y - frame.y) / frame.scaleY;
  const x = clamp(left, 0, frame.width);
  const y = clamp(top, 0, frame.height);
  const overlap = {
    x,
    y,
    width: clamp(left + selection.width / frame.scaleX, 0, frame.width) - x,
    height: clamp(top + selection.height / frame.scaleY, 0, frame.height) - y,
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
 * Converts a rectangle in pixels of the shown image into canvas pixels for the current image transform.
 *
 * @param {{x: number, y: number, width: number, height: number}} rect Rectangle in pixels of the shown image.
 * @param {Object} cropperImage Cropper.js image element.
 * @returns {{x: number, y: number, width: number, height: number}} Rectangle in canvas pixels.
 */
export function toCanvasRectangle(rect, cropperImage) {
  const frame = toImageFrame(cropperImage);

  return {
    x: frame.x + rect.x * frame.scaleX,
    y: frame.y + rect.y * frame.scaleY,
    width: rect.width * frame.scaleX,
    height: rect.height * frame.scaleY,
  };
}

/**
 * Returns the element that has the focus, inside open shadow roots, or `null` when nothing but `<body>` has it.
 *
 * @returns {Element|null} Focused element.
 */
export function focusedElement() {
  let element = document.activeElement;

  while (element.shadowRoot?.activeElement) {
    element = element.shadowRoot.activeElement;
  }

  return element === document.body ? null : element;
}

/**
 * Gives the focus back to the control that had it when the editor opened, in a task queued once the editor closed.
 *
 * A modal `<dialog>` returns the focus to that control only when the control can take it while the dialog closes.
 * FilePond disables the edit button of an entry while the editor runs and enables the same button again a few
 * microtasks after the editor settles, so the dialog cannot return the focus, which falls to `<body>` when the dialog
 * leaves the page. The task focuses the control, or, when the control still cannot take the focus or left the page, the
 * element of the page that had the focus, such as the `<file-pond>` element, which hands it to its own shadow tree.
 * Nothing moves when no control had the focus, when that element left the page, such as a widget destroyed or replaced
 * while the editor was open, or when an element other than `<body>` has the focus by then. The page does not scroll.
 *
 * @param {Element} previous Element of the page that had the focus when the editor opened, `document.activeElement`.
 * @param {Element|null} opener Element that had the focus at that time, inside shadow roots, see {@link focusedElement}.
 */
export function returnFocus(previous, opener) {
  setTimeout(() => {
    if (opener === null || !previous.isConnected || focusedElement() !== null) {
      return;
    }

    opener.focus({ preventScroll: true });

    if (focusedElement() !== opener) {
      previous.focus({ preventScroll: true });
    }
  });
}

/**
 * Opens the crop dialog for an image file.
 *
 * Apply resolves the crop `{ rect, aspectRatio }`, where `aspectRatio` is the active preset (width divided by height)
 * or `null` for a free selection, plus `rotate`, `flipX` and `flipY` when the image is not shown as it is. Reset
 * resolves `null`, which clears a stored crop, its rotation and its mirrors. Cancel, Escape and an image that fails to
 * load resolve `undefined`. Aborting `signal` closes the dialog and rejects with the abort reason. However the dialog
 * closes, the focus goes back to the control that opened it, see {@link returnFocus}.
 *
 * With `settings.rotateFlip`, the toolbar offers rotate left, rotate right, flip horizontal and flip vertical buttons,
 * disabled until Cropper.js has shown the image. A quarter turn fits the turned image into the canvas and starts the
 * selection over, centered and with the active preset; a mirror keeps the zoom and mirrors the selection with the
 * image, so it keeps the same image content. A stored orientation is shown again before the stored rectangle.
 *
 * @param {Blob} file Image to edit.
 * @param {{aspectRatio: *, aspectRatios: Array, labels: Object, options: Object, rotateFlip: boolean}} settings
 * Editor settings.
 * @param {{rect: Object, aspectRatio: number|null, rotate?: number, flipX?: boolean, flipY?: boolean}|null}
 * previousCrop Crop to restore.
 * @param {AbortSignal} signal Aborts the editing session.
 * @returns {Promise<Object|null|undefined>} Crop, `null` or `undefined`.
 */
export function openCropDialog(file, settings, previousCrop, signal) {
  return new Promise((resolve, reject) => {
    // The control that opened the editor, such as the edit button of the entry, before the dialog takes the focus.
    const previousFocus = document.activeElement;
    const opener = focusedElement();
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
    // The orientation the image is shown in, and the Cropper.js image once it is shown and restored, which enables the
    // rotate and flip buttons.
    let orientation = toOrientation(null);
    let shown = null;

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

    /**
     * Shows the image in an orientation with the given scale and translation, and returns whether Cropper.js accepted
     * the transform: a listener may cancel it, and an image that is neither scalable nor translatable keeps its own.
     * Only an accepted orientation is stored, so the posted state always describes the shown image.
     */
    const showOrientation = (cropperImage, next, scale, x, y) => {
      const [a, b, c, d] = toOrientationMatrix(next);
      const matrix = [a * scale, b * scale, c * scale, d * scale, x, y];

      cropperImage.$setTransform(matrix);

      if (cropperImage.$getTransform().some((value, index) => value !== matrix[index])) {
        return false;
      }

      orientation = next;

      return true;
    };

    /**
     * Shows the image in an orientation, scaled to fit the canvas and centered on it.
     */
    const fitOrientation = (cropperImage, next) => {
      const { naturalHeight, naturalWidth } = cropperImage.$image;
      const { offsetHeight, offsetWidth } = cropperImage.parentElement;
      const quarterTurn = next.rotate % 180 !== 0;
      const scale = Math.min(
        offsetWidth / (quarterTurn ? naturalHeight : naturalWidth),
        offsetHeight / (quarterTurn ? naturalWidth : naturalHeight),
      );

      const x = (offsetWidth - naturalWidth) / 2;
      const y = (offsetHeight - naturalHeight) / 2;

      return showOrientation(cropperImage, next, scale, x, y);
    };

    const turn = (degrees) => {
      const selection = getSelection();

      if (selection === null || !fitOrientation(shown, turnOrientation(orientation, degrees))) {
        return;
      }

      // After a quarter turn the selection cannot keep both its image content and a fixed preset, so it starts over.
      const frame = toImageFrame(shown);
      const width = frame.width * frame.scaleX;
      const height = frame.height * frame.scaleY;
      const box = {
        x: frame.x + (width * (1 - INITIAL_COVERAGE)) / 2,
        y: frame.y + (height * (1 - INITIAL_COVERAGE)) / 2,
        width: width * INITIAL_COVERAGE,
        height: height * INITIAL_COVERAGE,
      };
      const rect = activeRatio === null ? box : fitAspectRatio(box, activeRatio);

      selection.$change(rect.x, rect.y, rect.width, rect.height, activeRatio === null ? NaN : activeRatio, true);
    };

    const mirror = (horizontal) => {
      const selection = getSelection();

      if (selection === null) {
        return;
      }

      const [a, b, , , e, f] = shown.$getTransform();

      if (!showOrientation(shown, mirrorOrientation(orientation, horizontal), Math.hypot(a, b), e, f)) {
        return;
      }

      // The image is mirrored around its center, which Cropper.js shows at the natural center plus the translation.
      const { naturalHeight, naturalWidth } = shown.$image;
      const { x, y, width, height } = selection;

      selection.$change(
        horizontal ? naturalWidth + 2 * e - x - width : x,
        horizontal ? y : naturalHeight + 2 * f - y - height,
        width,
        height,
        activeRatio === null ? NaN : activeRatio,
        true,
      );
    };

    const restore = (cropperImage) => {
      const stored = toOrientation(previousCrop);

      if (isUpright(stored) || fitOrientation(cropperImage, stored)) {
        restoreSelection(cropperImage);
      }

      shown = cropperImage;
      orientationTools.forEach(([button]) => {
        button.disabled = false;
      });
    };

    const close = () => {
      listeners.abort();

      if (cropper !== null) {
        cropper.destroy();
      }

      URL.revokeObjectURL(objectUrl);
      dialog.close();
      dialog.remove();
      returnFocus(previousFocus, opener);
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

      const crop = { rect, aspectRatio: activeRatio };

      finish(isUpright(orientation) ? crop : { ...crop, ...orientation });
    };

    const initializeCropper = () => {
      cropper = new Cropper(image, { template: createTemplate(activeRatio), ...settings.options });

      const cropperImage = getImage();

      if (cropperImage !== null) {
        cropperImage.$ready(() => {
          restore(cropperImage);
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

    const orientationTools = settings.rotateFlip
      ? [
        [createButton(`${CLASS}__tool`, labels.rotateLeft, ICONS.rotateLeft), () => turn(-90)],
        [createButton(`${CLASS}__tool`, labels.rotateRight, ICONS.rotateRight), () => turn(90)],
        [createButton(`${CLASS}__tool`, labels.flipHorizontal, ICONS.flipHorizontal), () => mirror(true)],
        [createButton(`${CLASS}__tool`, labels.flipVertical, ICONS.flipVertical), () => mirror(false)],
      ]
      : [];

    orientationTools.forEach(([button, action]) => {
      button.disabled = true;
      listen(button, 'click', action);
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
    toolbar.append(zoomOut, zoomIn, ...orientationTools.map(([button]) => button), reset);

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
 * Normalizes the extension props into editor settings, falling back to the defaults for missing values. The rotate and
 * flip buttons are shown unless `rotateFlip` is `false`.
 *
 * @param {Object} props `CropperTransform` props.
 * @returns {{aspectRatio: *, aspectRatios: Array, labels: Object, options: Object, rotateFlip: boolean}} Editor
 * settings.
 */
export function createSettings(props) {
  return {
    aspectRatio: props.aspectRatio,
    aspectRatios: Array.isArray(props.aspectRatios) ? props.aspectRatios : DEFAULT_ASPECT_RATIOS,
    labels: { ...DEFAULT_LABELS, ...props.labels },
    options: { ...props.options },
    rotateFlip: props.rotateFlip !== false,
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
 * FilePond transform extension that edits the crop state of image entries.
 *
 * Props: `aspectRatio` (initial preset), `aspectRatios` (preset buttons), `labels`, `options` (Cropper.js options),
 * `rotateFlip` (rotate and flip buttons, `true` by default) and `openEditor` (editor function, `openCropDialog` by
 * default). The transform never returns a file.
 */
export const CropperTransform = createTransformExtension({
  name: 'CropperTransform',
  props: {
    actionTransform: 'editMedia',
    aspectRatio: null,
    aspectRatios: DEFAULT_ASPECT_RATIOS,
    labels: {},
    options: {},
    rotateFlip: true,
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
