/**
 * FilePond 5 runtime for yii2-extensions/filepond.
 *
 * `tools/build-assets.mjs` bundles this module, FilePond, Cropper.js and the cropper extension into one script that
 * adds only `window.yii2FilePond`. The server renders `<file-pond><input type="file" id="..."></file-pond>` and calls
 * `yii2FilePond.create(id, config)`. The runtime defines the `<file-pond>` element once and configures each element on
 * its own: extensions from an explicit registry, the entry template, the locale, seeded entries and their restoration on
 * form reset, encoded submission through hidden inputs, the crop companion field and the `files` list read by Yii's
 * client-side file validation.
 */
import { createExtension, defineFilePond } from 'filepond';
import { DataURLStore } from 'filepond/extensions/data-url-store.js';
import { FileExtensionValidator } from 'filepond/extensions/file-extension-validator.js';
import { FileMimeTypeValidator } from 'filepond/extensions/file-mime-type-validator.js';
import { FileNameTransform } from 'filepond/extensions/file-name-transform.js';
import { FileSizeValidator } from 'filepond/extensions/file-size-validator.js';
import { ImageBitmapTransform } from 'filepond/extensions/image-bitmap-transform.js';
import { ListCountValidator } from 'filepond/extensions/list-count-validator.js';
import { ListSizeValidator } from 'filepond/extensions/list-size-validator.js';
import { MediaResolutionValidator } from 'filepond/extensions/media-resolution-validator.js';
import { locale as defaultLocale } from 'filepond/locales/en-gb.js';
import { appendEntryImageView, createFilePondEntryList, withNodeTree } from 'filepond/templates';
import { CropperTransform } from '../cropper/filepond-cropper.js';

/**
 * Extensions that `config.extensions` may name, keyed by FilePond extension name.
 */
export const EXTENSIONS = Object.freeze({
  FileExtensionValidator,
  FileMimeTypeValidator,
  FileNameTransform,
  FileSizeValidator,
  ImageBitmapTransform,
  ListCountValidator,
  ListSizeValidator,
  MediaResolutionValidator,
});

/**
 * Whether an entry holds a `File`, which a multipart submission posts; seeded entries hold none.
 */
function holdsFile(entry) {
  return entry.file instanceof File;
}

/**
 * View extension that mirrors the crops into a companion field as JSON `[{ name, size, crop }]`, with one item per
 * entry that holds a `File`, in list order, which is the order of the files in the multipart submission; `crop` is
 * `null` for an uncropped file. Seeded entries, which post a stored value instead of a file, are left out. Listing
 * every file lets the server match crops to uploads in order even when two uploads share a name and size. The field
 * is empty when nothing is cropped. Prop: `element`, the companion field.
 */
export const CropFieldSync = createExtension({
  name: 'CropFieldSync',
  type: 'view',
  props: {},
  factory: ({ props }, { on }) => ({
    destroy: on('updateEntries', (entries) => {
      const files = entries.filter(holdsFile);

      props.element.value = files.some((entry) => entry.state.crop)
        ? JSON.stringify(files.map(({ name, size, state }) => ({ name, size, crop: state.crop ?? null })))
        : '';
    }),
  }),
});

const instances = new Map();
const snapshots = new Map();
const restoredAttributes = new WeakMap();
let defined = false;

/**
 * Maps an entry stored by `DataURLStore` to the posted value of encoded mode: the FilePond 4 File Encode shape
 * `{ name, type, data, metadata }` with the base64 payload without its `data:` prefix and the crop in `metadata`.
 * Values that are not data URLs, such as the stored value of a seeded entry, are posted unchanged.
 *
 * @param {Object} entry FilePond entry.
 * @returns {*} Value to post for the entry.
 */
export function toEncodedValue(entry) {
  const { crop, value } = entry.state;

  if (typeof value !== 'string' || !value.startsWith('data:')) {
    return value;
  }

  return {
    name: entry.name,
    type: entry.type,
    data: value.slice(value.indexOf(',') + 1),
    metadata: crop ? { crop } : {},
  };
}

/**
 * Converts a value of the encoded value list to the string the form posts, as FilePond 5.0.6 does for the form value of
 * its element: objects as JSON, every other value as text.
 *
 * @param {*} value Value returned by {@link toEncodedValue}.
 * @returns {string} Posted string.
 */
export function toFormValue(value) {
  return typeof value === 'object' && !Array.isArray(value) ? JSON.stringify(value) : `${value}`;
}

/**
 * Posts the values of an encoded element through hidden inputs placed right after it.
 *
 * FilePond 5.0.6 posts the value list as the form value of the form-associated `<file-pond>` element. Native submission
 * and `FormData` read it, but serializers that collect only `input`, `select` and `textarea` elements, such as the
 * jQuery `serialize()` that Yii's ActiveForm AJAX validation sends, leave it out. The element's `ValueCallbackStore`
 * keeps building the value list and the `required` state; only its `onChange` is replaced, so the element sets no form
 * value and each value posts once, from its hidden input, in list order. Like FilePond's own handler, the new one also
 * checks the validity and dispatches `change`. The inputs take the `name`, the `form` attribute and the `disabled`
 * state of the element, leave the page with it and come back after it when it is connected again, where FilePond
 * restores its own handler, so the replacement is set again. The list is copied, because the store empties the array
 * it passed when it is destroyed on disconnection. Aborting the returned controller removes the inputs.
 *
 * @param {HTMLElement} element FilePond element.
 * @returns {AbortController} Controller that removes the inputs and the listeners.
 */
export function mirrorValues(element) {
  const controller = new AbortController();
  const { signal } = controller;
  const inputs = [];
  let values = [];

  function sync() {
    while (inputs.length > values.length) {
      inputs.pop().remove();
    }

    while (inputs.length < values.length) {
      const input = document.createElement('input');

      input.type = 'hidden';
      inputs.push(input);
    }

    const form = element.getAttribute('form');

    inputs.forEach((input, index) => {
      input.name = element.getAttribute('name') ?? 'filepond';
      input.value = toFormValue(values[index]);
      input.disabled = element.hasAttribute('disabled');

      if (form === null) {
        input.removeAttribute('form');
      } else {
        input.setAttribute('form', form);
      }
    });

    element.after(...inputs);
  }

  function onChange(list) {
    values = [...list];
    sync();
    element.checkValidity();
    element.dispatchEvent(new CustomEvent('change'));
  }

  function store() {
    element.ValueCallbackStore = { entryToValue: toEncodedValue, onChange };
  }

  const observer = new MutationObserver(sync);
  const options = { signal };

  observer.observe(element, { attributeFilter: ['disabled', 'form', 'name'] });
  element.addEventListener(
    'connected',
    () => {
      store();
      sync();
    },
    options,
  );
  element.addEventListener('disconnected', () => inputs.forEach((input) => input.remove()), options);
  signal.addEventListener('abort', () => {
    observer.disconnect();
    inputs.forEach((input) => input.remove());
  });
  store();

  return controller;
}

/**
 * Store nodes of the entry template removed in encoded mode: the state indicator with its undo button and the
 * "upload complete / tap to undo" texts of the entry info.
 */
export const STORE_NODES = Object.freeze(['entry-store-state', 'file-store-spring']);

/**
 * Creates the entry list template: the default list plus the image view with its edit button. Encoded mode drops the
 * {@link STORE_NODES}, because storing, "upload complete" and undo do not apply to a value posted with the form.
 *
 * @param {boolean} encoded Whether the element posts encoded values.
 * @returns {Array} Entry list template.
 */
export function createTemplate(encoded) {
  const template = appendEntryImageView(createFilePondEntryList(), { enableReset: false });

  if (encoded) {
    STORE_NODES.forEach((key) => withNodeTree(template).remove(key));
  }

  return template;
}

/**
 * Converts a seeded file `{ name, size, type, poster, value }` into a FilePond entry that posts `value` and shows
 * `poster` (an absolute URL) as its image.
 *
 * @param {Object} file Seeded file.
 * @returns {Object} FilePond entry.
 */
export function toEntry({ poster, value, ...file }) {
  const entry = { ...file, state: { value } };

  if (poster) {
    entry.extensionState = { EntryListView: { poster } };
  }

  return entry;
}

/**
 * Resolves the extension list of an element: the configured registry extensions in configuration order, then the
 * cropper (after every configured transform, so it edits the transformed file), the crop field and the encoded store.
 *
 * @param {Object} config Widget configuration.
 * @returns {Array} Extension tuples for the `extensions` property.
 * @throws {Error} When an extension is not in the registry or the crop field does not exist.
 */
export function createExtensions(config) {
  const { cropper, encoded, extensions } = config;
  const list = Object.entries(extensions ?? {}).map(([name, options]) => {
    if (!Object.hasOwn(EXTENSIONS, name)) {
      throw new Error(`FilePond extension "${name}" is not supported.`);
    }

    return [EXTENSIONS[name], options];
  });

  if (cropper) {
    const { inputId, ...options } = cropper;

    list.push([CropperTransform, options]);

    if (inputId) {
      const element = document.getElementById(inputId);

      if (element === null) {
        throw new Error(`FilePond crop input "${inputId}" was not found.`);
      }

      list.push([CropFieldSync, { element }]);
    }
  }

  if (encoded === true) {
    list.push([DataURLStore, { shouldStore: () => true }]);
  }

  return list;
}

/**
 * Returns the files that the entries hold, in list order, as a `FileList`. Seeded entries, which post a stored value
 * instead of a file, are left out.
 *
 * @param {Array} entries FilePond entries.
 * @returns {FileList} Files of the entries.
 */
export function toFileList(entries) {
  const transfer = new DataTransfer();

  entries.filter(holdsFile).forEach(({ file }) => transfer.items.add(file));

  return transfer.files;
}

/**
 * Gives the element the `files` list of a file input, so Yii's client-side `file` and `image` validators, which read
 * `files` from the input of the attribute, validate the files of the current entries.
 */
function exposeFiles(element) {
  Object.defineProperty(element, 'files', { get: () => toFileList(element.currentEntries) });
}

function rebuildInput(element) {
  const input = document.createElement('input');

  input.type = 'file';

  for (const name of ['id', 'name', 'accept', 'required', 'disabled']) {
    if (element.hasAttribute(name)) {
      input.setAttribute(name, element.getAttribute(name));
    }
  }

  input.multiple = element.multiple;

  return input;
}

/**
 * Host attributes that FilePond writes from its own state: the `aria-description` it computes from the entries and the
 * validity, the `dragging` flag of an entry drag, and `noattribution`, which reflects the `noAttribution` property that
 * every `create()` sets from its configuration. They are not carried to a new element.
 */
const MANAGED_ATTRIBUTES = Object.freeze(['aria-description', 'dragging', 'noattribution']);

/**
 * Host attributes that FilePond copies from the file input on connection, taking the value of the input when the input
 * has the attribute and the value of the host otherwise.
 */
const INPUT_ATTRIBUTES = Object.freeze(['id', 'name', 'required', 'disabled', 'accept', 'webkitdirectory']);

/**
 * Returns the attributes of a host to build its next element with: every attribute except those FilePond manages and
 * those it copies again from the input, so the next element starts like a host rendered with the input.
 */
function hostAttributes(element, input) {
  return Array.from(element.attributes, ({ name, value }) => [name, value]).filter(
    ([name]) => !MANAGED_ATTRIBUTES.includes(name) && !(INPUT_ATTRIBUTES.includes(name) && input.hasAttribute(name)),
  );
}

function wrap(input) {
  const element = document.createElement('file-pond');
  const { nextSibling, parentNode } = input;

  for (const [name, value] of restoredAttributes.get(input) ?? [['class', 'filepond']]) {
    element.setAttribute(name, value);
  }

  element.append(input);
  parentNode.insertBefore(element, nextSibling);

  return element;
}

function mount(id) {
  const target = document.getElementById(id);

  if (target === null) {
    throw new Error(`FilePond input "${id}" was not found.`);
  }

  if (target.localName === 'file-pond') {
    return { element: target, input: snapshots.get(id) ?? rebuildInput(target) };
  }

  if (!target.matches('input[type="file"]')) {
    throw new Error(`Element "${id}" is not a file input.`);
  }

  const input = target.cloneNode();

  return { element: target.closest('file-pond') ?? wrap(target), input };
}

function define() {
  if (defined) {
    return;
  }

  document.querySelectorAll('file-pond > input[type="file"][id]').forEach((input) => {
    snapshots.set(input.id, input.cloneNode());
  });
  defineFilePond({});
  defined = true;
}

/**
 * Sets the locale and keeps it readable: FilePond 5.0 (still in 5.0.6) declares a `locale` setter without a getter, so
 * reading `element.locale` returns `undefined`, also inside FilePond. The element gets an own accessor that returns the
 * stored object and forwards writes to the FilePond setter.
 */
function setLocale(element, locale) {
  let current = locale;

  Object.defineProperty(element, 'locale', {
    get: () => current,
    set(value) {
      current = value;
      Reflect.set(Object.getPrototypeOf(element), 'locale', value, element);
    },
  });

  element.locale = locale;
}

/**
 * Restores the seeded entries when the form of the element is reset. FilePond 5.0.6 resets the list to the entries set
 * through its `value` property, which builds `{ src }` entries from URLs, so without this a reset empties the list and
 * the kept values stop posting. FilePond's `formResetCallback` runs after the `reset` event: before `form.reset()`
 * returns, but after the microtasks queued by the listener when a reset button is clicked. The entries are therefore
 * restored in a task queued by the listener, unless the reset was cancelled or the instance was destroyed meanwhile.
 * Elements without seeded entries keep FilePond's reset.
 *
 * @param {HTMLElement} element FilePond element.
 * @param {Array} entries Seeded files.
 * @returns {AbortController} Controller that removes the listener and cancels a pending restore.
 */
export function restoreOnReset(element, entries) {
  const controller = new AbortController();
  const { form } = element;

  if (form && entries.length > 0) {
    form.addEventListener(
      'reset',
      (event) => {
        setTimeout(() => {
          if (!event.defaultPrevented && !controller.signal.aborted) {
            element.entries = entries.map(toEntry);
          }
        });
      },
      { signal: controller.signal },
    );
  }

  return controller;
}

function configure(element, config, extensions) {
  const encoded = config.encoded === true;
  const controllers = [];

  element.extensions = extensions;
  element.EntryListView = { template: createTemplate(encoded) };

  if (encoded) {
    controllers.push(mirrorValues(element));
  }

  if (config.workersUrl) {
    element.workersURL = config.workersUrl.replace(/\/+$/, '');
  }

  exposeFiles(element);
  element.noAttribution = config.noAttribution === true;
  setLocale(element, config.locale ?? defaultLocale);

  const entries = config.entries ?? [];

  element.entries = entries.map(toEntry);
  controllers.push(restoreOnReset(element, entries));

  return controllers;
}

/**
 * Returns the `<file-pond>` element created for the given input id, or `null`.
 *
 * @param {string} id Input id.
 * @returns {HTMLElement|null} FilePond element.
 */
export function get(id) {
  return instances.get(id)?.element ?? null;
}

/**
 * Destroys the instance created for the given input id: the form reset listener and, in encoded mode, the hidden value
 * inputs are removed, the `<file-pond>` element is replaced by a clone of the original input, which FilePond had
 * removed, and FilePond tears down the element's extensions. The attributes of the element, such as `class`, `form`, `style`, `data-*` and `aria-*`, are kept for the
 * element that `create()` builds around the input again; attributes that FilePond manages or copies from the input are
 * not.
 *
 * @param {string} id Input id.
 * @returns {boolean} Whether an instance was destroyed.
 */
export function destroy(id) {
  const instance = instances.get(id);

  if (instance === undefined) {
    return false;
  }

  instances.delete(id);
  instance.controllers.forEach((controller) => controller.abort());
  restoredAttributes.set(instance.input, hostAttributes(instance.element, instance.input));
  instance.element.replaceWith(instance.input);

  return true;
}

/**
 * Creates or replaces the FilePond instance of an input.
 *
 * The input may be wrapped in `<file-pond>` by the server or bare, in which case it is wrapped in an element with the
 * class `filepond`, or with the attributes its previous element had when it was destroyed. Configuration keys:
 * `extensions` (`{ name: options }` from the registry), `cropper` (`CropperTransform` props plus `inputId` of the crop
 * field), `encoded`, `entries`, `locale`, `noAttribution` and `workersUrl`.
 *
 * @param {string} id Input id.
 * @param {Object} [config] Widget configuration.
 * @returns {HTMLElement} FilePond element.
 * @throws {Error} When the input, an extension or the crop field cannot be resolved.
 */
export function create(id, config = {}) {
  const extensions = createExtensions(config);

  destroy(id);

  const { element, input } = mount(id);

  define();
  instances.set(id, { element, input, controllers: configure(element, config, extensions) });

  return element;
}

window.yii2FilePond = { create, destroy, get };
