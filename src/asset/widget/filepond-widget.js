/**
 * FilePond 5 runtime for yii2-extensions/filepond.
 *
 * `tools/build-assets.mjs` bundles this module, FilePond, Cropper.js, the cropper extension and the PDF preview into
 * one script that adds only `window.yii2FilePond`. The server renders
 * `<file-pond><input type="file" id="..."></file-pond>` and calls `yii2FilePond.create(id, config)`. The runtime
 * defines the `<file-pond>` element once and configures each element on its own: extensions from an explicit registry,
 * the entry template, the locale, seeded entries and their restoration on form reset, the replacement of the entry of a
 * single-file element, files pasted while the element has the focus, encoded submission through hidden inputs, the crop
 * companion field and the `files` list read by Yii's client-side file validation.
 */
import { createExtension, defineFilePond } from 'filepond';
import { ClipboardSource } from 'filepond/extensions/clipboard-source.js';
import { DataURLStore } from 'filepond/extensions/data-url-store.js';
import { EntryListView } from 'filepond/extensions/entry-list-view.js';
import { FileExtensionValidator } from 'filepond/extensions/file-extension-validator.js';
import { FileInputSource } from 'filepond/extensions/file-input-source.js';
import { FileMimeTypeValidator } from 'filepond/extensions/file-mime-type-validator.js';
import { FileNameTransform } from 'filepond/extensions/file-name-transform.js';
import { FileSizeValidator } from 'filepond/extensions/file-size-validator.js';
import { ImageBitmapTransform } from 'filepond/extensions/image-bitmap-transform.js';
import { ListCountValidator } from 'filepond/extensions/list-count-validator.js';
import { ListSizeValidator } from 'filepond/extensions/list-size-validator.js';
import { MediaResolutionValidator } from 'filepond/extensions/media-resolution-validator.js';
import { SourceDescriptionView } from 'filepond/extensions/source-description-view.js';
import { SourceListView } from 'filepond/extensions/source-list-view.js';
import { locale as defaultLocale } from 'filepond/locales/en-gb.js';
import { appendEntryImageView, createFilePondEntryList, withNodeTree } from 'filepond/templates';
import { getExtensionFromMimeType, getFilenameWithoutExtension, updateFilename } from 'filepond/utils';
import { CropperTransform } from '../cropper/filepond-cropper.js';
import { PdfPreview, appendEntryPdfView, toDocumentUrl } from '../pdf/filepond-pdf-preview.js';

/**
 * Returns a copy of a FilePond extension whose instances receive an adapted extension context and adapted props. The
 * copy keeps the name and the type of the extension, so it takes the place of the original in FilePond's default
 * extension set and receives the props FilePond addresses to that name.
 *
 * @param {Function} extension FilePond extension.
 * @param {{context: Function, props: Function}} adapters `context` maps the context FilePond passes to a new instance,
 * `props` maps each props update of the instance.
 * @returns {Function} Adapted extension.
 */
export function adaptExtension(extension, { context, props }) {
  return Object.defineProperties(
    (manager) => {
      const instance = extension(context(manager));
      const { setProps } = instance;

      instance.setProps = (values) => setProps(props(values));

      return instance;
    },
    { name: { value: extension.name }, type: { value: extension.type } },
  );
}

/**
 * Returns a file whose name ends with the extension of its type, when the type differs from the type of the file it
 * was made from: `photo.png` re-encoded as WebP becomes `photo.webp`, and JPEG output takes `.jpg`. A file of the same
 * type, or of a type without a known extension, is returned unchanged.
 *
 * @param {File} file File produced by a transform.
 * @param {Blob} source File the transform read.
 * @returns {File} File to store in the entry.
 */
export function matchExtensionToType(file, source) {
  const extension = file.type === source.type ? undefined : getExtensionFromMimeType(file.type, { jpeg: 'jpg' });

  return extension === undefined ? file : updateFilename(file, `${getFilenameWithoutExtension(file.name)}${extension}`);
}

/**
 * `ImageBitmapTransform` whose output file takes the extension of its type. FilePond 5.0.6 keeps the source name when
 * the `type` option, or a browser without an encoder for the source type, changes the format, so a PNG re-encoded as
 * WebP was posted as `photo.png` and failed Yii's extension-by-MIME check. Both submission modes post the new name,
 * because FilePond copies the name of the file to the entry.
 */
const RenamingImageBitmapTransform = adaptExtension(ImageBitmapTransform, {
  context: (manager) => ({
    ...manager,
    updateEntry: (entry, ...updates) => manager.updateEntry(
      entry,
      ...updates.map((update) => (update.file instanceof File
        ? { ...update, file: matchExtensionToType(update.file, entry.file) }
        : update)),
    ),
  }),
  props: (values) => values,
});

/**
 * Extensions that `config.extensions` may name, keyed by FilePond extension name.
 */
export const EXTENSIONS = Object.freeze({
  FileExtensionValidator,
  FileMimeTypeValidator,
  FileNameTransform,
  FileSizeValidator,
  ImageBitmapTransform: RenamingImageBitmapTransform,
  ListCountValidator,
  ListSizeValidator,
  MediaResolutionValidator,
});

/**
 * Whether an entry holds a `File`; seeded entries hold none.
 */
function holdsFile(entry) {
  return entry.file instanceof File;
}

/**
 * Whether a multipart submission posts the `File` of an entry. FilePond 5.0.6 posts the `value` state of an entry that
 * has one, such as a seeded entry, and the `File` of the entry otherwise.
 */
function postsFile(entry) {
  return !Object.hasOwn(entry.state, 'value') && holdsFile(entry);
}

/**
 * FilePond's own multipart `ValueCallbackStore.onChange` handlers, keyed by the handler that decorates them, so a
 * decorated handler is never decorated again.
 */
const decoratedHandlers = new WeakMap();

/**
 * Writes the crop companion field of a multipart element from the files the element posts.
 *
 * FilePond 5.0.6 sets the form value of the element in `ValueCallbackStore.onChange`, which its `updateEntries` handler
 * calls through a debounce: a change within 16 ms of the previous call, such as the second of two reorders in one task,
 * runs in a later task, and until then the element still posts the previous list. Writing the field from the entries
 * would pair a submission in that window with crops of another order. The field is therefore written from the list
 * FilePond posts, recorded by decorating FilePond's own handler, which still receives the unchanged list, sets the form
 * value and returns or throws as before.
 *
 * The value is JSON `[{ name, size, crop }]`: one item per posted `File`, in posted order, which is the order of the
 * uploads, with the name and size of the file and the last crop of the entry holding it, also when that entry was
 * removed while the file is still posted, or `null`. It is empty when no posted file is cropped. A crop change rewrites
 * the field at once, because FilePond calls no handler while the posted list is unchanged. FilePond sets its own handler
 * again on every connection, so the decoration follows each `connected` event and, like the first one, starts from the
 * files of the current entries, which FilePond has just posted.
 *
 * @param {HTMLElement} element FilePond element in multipart mode.
 * @param {HTMLInputElement} field Crop companion field.
 * @returns {AbortController} Controller that stops writing the field.
 * @throws {Error} When the element exposes no `ValueCallbackStore.onChange` handler to decorate.
 */
export function syncCropField(element, field) {
  const controller = new AbortController();
  const { signal } = controller;
  const crops = new WeakMap();
  let posted;

  function remember(entries) {
    entries.filter(holdsFile).forEach(({ file, state }) => crops.set(file, state.crop));
  }

  function write() {
    const files = posted.map((file) => ({ name: file.name, size: file.size, crop: crops.get(file) ?? null }));

    field.value = files.some(({ crop }) => crop !== null) ? JSON.stringify(files) : '';
  }

  function decorate() {
    const { onChange } = element.ValueCallbackStore ?? {};

    if (typeof onChange !== 'function') {
      throw new Error(
        'FilePond exposes no ValueCallbackStore.onChange handler, so the crop field cannot follow the posted files.',
      );
    }

    const original = decoratedHandlers.get(onChange) ?? onChange;
    const decorated = (list, ...rest) => {
      if (!signal.aborted) {
        posted = list.filter((value) => value instanceof File);
        write();
      }

      return original(list, ...rest);
    };

    remember(element.currentEntries);
    posted = element.currentEntries.filter(postsFile).map(({ file }) => file);
    write();
    decoratedHandlers.set(decorated, original);
    element.ValueCallbackStore = { onChange: decorated };
  }

  signal.addEventListener('abort', element.on('updateEntries', (entries) => {
    remember(entries);
    write();
  }));
  element.addEventListener('connected', decorate, { signal });
  decorate();

  return controller;
}

/**
 * View extension that reports the disabled state of the element when it changes. FilePond propagates the state from
 * `formDisabledCallback`, which the browser calls while the `disabled` attribute of the element, or of an ancestor
 * `<fieldset>`, changes, before control returns to the script that changed it. Prop: `onChange`, called with the
 * state.
 */
export const DisabledStateSync = createExtension({
  name: 'DisabledStateSync',
  type: 'view',
  props: { disabled: false, onChange: undefined },
  factory: ({ didSetProps }) => {
    didSetProps(({ disabled, onChange }) => onChange?.(disabled));

    return { destroy() {} };
  },
});

const instances = new Map();
const snapshots = new WeakMap();
const restoredAttributes = new WeakMap();
let defined = false;

/**
 * Maps an entry stored by `DataURLStore` to the posted value of encoded mode: the FilePond 4 File Encode shape
 * `{ name, type, data, metadata }` with the base64 payload without its `data:` prefix and the crop in `metadata`. Only
 * an entry that holds a `File` and whose stored value is a data URL is encoded. Every other value, such as the stored
 * value of a seeded entry, even one that starts with `data:`, is posted unchanged.
 *
 * @param {Object} entry FilePond entry.
 * @returns {*} Value to post for the entry.
 */
export function toEncodedValue(entry) {
  const { crop, value } = entry.state;

  if (!holdsFile(entry) || typeof value !== 'string' || !value.startsWith('data:')) {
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
 * The `name` and `form` attributes reach the inputs on the next microtask. The disabled state reaches them before the
 * change of the `disabled` attribute returns, through the returned {@link DisabledStateSync} extension, so disabling
 * the element and submitting the form in the same task, also with `form.submit()` or a serializer such as jQuery
 * `serialize()`, leaves the values out.
 *
 * @param {HTMLElement} element FilePond element.
 * @returns {{controller: AbortController, extension: Array}} Controller that removes the inputs and the listeners,
 * and the {@link DisabledStateSync} extension tuple to install on the element.
 */
export function mirrorValues(element) {
  const controller = new AbortController();
  const { signal } = controller;
  const inputs = [];
  let disabled = false;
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
      input.disabled = disabled || element.hasAttribute('disabled');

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

  return {
    controller,
    extension: [
      DisabledStateSync,
      {
        onChange: (state) => {
          disabled = state;

          if (!signal.aborted) {
            sync();
          }
        },
      },
    ],
  };
}

/**
 * Store nodes of the entry template removed in encoded mode: the state indicator with its undo button and the
 * "upload complete / tap to undo" texts of the entry info.
 */
export const STORE_NODES = Object.freeze(['entry-store-state', 'file-store-spring']);

/**
 * Creates the entry list template: the default list plus the image view with its edit button, and the PDF view when
 * `pdfPreview` is set. Encoded mode drops the {@link STORE_NODES}, because storing, "upload complete" and undo do not
 * apply to a value posted with the form.
 *
 * @param {boolean} encoded Whether the element posts encoded values.
 * @param {Object|null} [pdfPreview] PDF preview options, see `appendEntryPdfView()`, or `null` for no PDF view.
 * @returns {Array} Entry list template.
 */
export function createTemplate(encoded, pdfPreview = null) {
  const template = appendEntryImageView(createFilePondEntryList(), { enableReset: false });

  if (encoded) {
    STORE_NODES.forEach((key) => withNodeTree(template).remove(key));
  }

  return pdfPreview ? appendEntryPdfView(template, pdfPreview) : template;
}

/**
 * Converts a seeded file `{ name, size, type, poster, pdf, value }` into a FilePond entry that posts `value`, shows
 * `poster` (an absolute URL) as its image and keeps `pdf`, when it is an `http:` or `https:` URL, as the document the
 * PDF view shows. Any other `pdf` value is dropped.
 *
 * @param {Object} file Seeded file.
 * @returns {Object} FilePond entry.
 */
export function toEntry({ pdf, poster, value, ...file }) {
  const entry = { ...file, state: { value } };
  const src = toDocumentUrl(pdf);

  if (poster) {
    entry.extensionState = { EntryListView: { poster } };
  }

  if (src !== null) {
    entry.extensionState = { ...entry.extensionState, PdfPreview: { src } };
  }

  return entry;
}

/**
 * Whether the element accepts one file: FilePond 5 sets `maxFiles` to `1` for an input without `multiple`.
 */
function acceptsOneFile(element) {
  return element.maxFiles === 1;
}

/**
 * Returns the adapters that make an extension adding entries replace the entry of an element that accepts one file:
 * `props` gives the extension `preventAddEntries: false` while the element accepts one file, and `replace` removes the
 * current entry before the extension inserts at least one entry.
 */
function replacing(element) {
  return {
    props: (values) => (acceptsOneFile(element) ? { ...values, preventAddEntries: false } : values),
    replace: (manager) => ({
      ...manager,
      insertEntries: (entries, index) => {
        if (acceptsOneFile(element) && [entries].flat().length > 0) {
          manager.removeEntries();
        }

        manager.insertEntries(entries, index);
      },
    }),
  };
}

/**
 * Returns FilePond's default extensions that add entries, adapted so that a file the user picks or drops replaces the
 * entry of an element that accepts one file, as FilePond 4 did.
 *
 * FilePond 5.0.6 has no replace option. Once the list of a single-file element holds an entry, it propagates
 * `preventAddEntries`, which disables the browse button, the file picker and dropping, and it discards an entry
 * inserted past `maxFiles`. The adapted `FileInputSource` and `EntryListView` remove the current entry before they
 * insert a picked or dropped file, and the four extensions that read `preventAddEntries` receive `false` while the
 * element accepts one file. Elements that accept several files keep FilePond's behavior. The paste source,
 * {@link createPasteSource}, replaces the entry the same way.
 *
 * @param {HTMLElement} element FilePond element.
 * @returns {Array} Adapted `FileInputSource`, `EntryListView`, `SourceDescriptionView` and `SourceListView`.
 */
export function createReplacingExtensions(element) {
  const { props, replace } = replacing(element);
  const keep = (manager) => manager;

  return [
    adaptExtension(FileInputSource, { context: replace, props }),
    adaptExtension(EntryListView, { context: replace, props }),
    adaptExtension(SourceDescriptionView, { context: keep, props }),
    adaptExtension(SourceListView, { context: keep, props }),
  ];
}

/**
 * Whether the keyboard focus is on the element: the document, or the shadow root that holds the element, reports the
 * element or one of its descendants as its focused element. Browsers report the focus on a part of the element's own
 * shadow tree, such as its browse button, an entry button, or the drop area the user clicked, as the focus on the
 * element.
 *
 * @param {HTMLElement} element FilePond element.
 * @returns {boolean} Whether the element has the focus.
 */
export function hasFocus(element) {
  return element.contains(element.getRootNode().activeElement ?? null);
}

/**
 * Returns the files of the clipboard data of a `paste` event, in clipboard order. A file without a name is named
 * `image`, or `file` when its type is not an image type, followed by the extension of its type, such as `image.png`,
 * the name Chromium and Firefox give a pasted image, because PHP drops a multipart upload with an empty file name.
 *
 * @param {DataTransfer} transfer Clipboard data.
 * @returns {File[]} Pasted files.
 */
export function toPastedFiles(transfer) {
  return Array.from(transfer.files, (file) => {
    if (file.name !== '') {
      return file;
    }

    const name = file.type.startsWith('image/') ? 'image' : 'file';

    return updateFilename(file, `${name}${getExtensionFromMimeType(file.type, { jpeg: 'jpg' }) ?? ''}`);
  });
}

/**
 * Returns FilePond's `ClipboardSource` adapted to the element, with its props: the element takes the files pasted while
 * it has the focus the way it takes the files the user picks.
 *
 * Every source listens for `paste` on the document element, so each element sees every paste. The element handles a
 * paste only while it has the focus, see {@link hasFocus}, and is not disabled by its `disabled` attribute or a disabled
 * `<fieldset>`; FilePond's source then also needs files on the clipboard and, in a list that accepts several files,
 * room for another entry. It cancels the paste it handles and stops its propagation, so bubbling `document` and `window`
 * listeners do not receive it. Every other paste, such as text pasted into a field, a paste while another element or
 * nothing has the focus, or a paste without files, is left to the page and its default action.
 *
 * The adapted source inserts the files of the clipboard, see {@link toPastedFiles}, instead of the clipboard data, which
 * FilePond 5.0.6 reads into an entry without a file for each text item next to the files, such as the HTML a browser
 * copies with an image. An element that accepts one file replaces its entry with the first pasted file, as
 * {@link createReplacingExtensions} does for picked and dropped files.
 *
 * @param {HTMLElement} element FilePond element.
 * @returns {Array} Extension tuple of the adapted `ClipboardSource` and its `shouldHandlePaste` prop.
 */
export function createPasteSource(element) {
  const { props, replace } = replacing(element);
  const insertFiles = (manager) => ({
    ...manager,
    insertEntries: (entries, index) => manager.insertEntries(
      [entries].flat().flatMap(({ origin, src }) => toPastedFiles(src).map((file) => ({ src: file, origin }))),
      index,
    ),
  });

  return [
    adaptExtension(ClipboardSource, { context: (manager) => insertFiles(replace(manager)), props }),
    { shouldHandlePaste: () => hasFocus(element) && !element.matches(':disabled') },
  ];
}

/**
 * Resolves the extension list of an element: the configured registry extensions in configuration order, then the
 * cropper (after every configured transform, so it edits the transformed file), the PDF preview and the encoded store.
 *
 * @param {Object} config Widget configuration.
 * @returns {Array} Extension tuples for the `extensions` property.
 * @throws {Error} When an extension is not in the registry.
 */
export function createExtensions(config) {
  const { cropper, encoded, extensions, pdfPreview } = config;
  const list = Object.entries(extensions ?? {}).map(([name, options]) => {
    if (!Object.hasOwn(EXTENSIONS, name)) {
      throw new Error(`FilePond extension "${name}" is not supported.`);
    }

    return [EXTENSIONS[name], options];
  });

  if (cropper) {
    // `inputId` names the crop field, see `findCropField()`; it is not a `CropperTransform` prop.
    const { inputId, ...options } = cropper;

    list.push([CropperTransform, options]);
  }

  if (pdfPreview) {
    list.push(PdfPreview);
  }

  if (encoded === true) {
    list.push([DataURLStore, { shouldStore: () => true }]);
  }

  return list;
}

/**
 * Returns the crop companion field named by `config.cropper.inputId`, or `null` when the configuration names none.
 *
 * @param {Object} config Widget configuration.
 * @returns {HTMLInputElement|null} Crop companion field.
 * @throws {Error} When the named field does not exist.
 */
export function findCropField(config) {
  const inputId = config.cropper?.inputId;

  if (!inputId) {
    return null;
  }

  const field = document.getElementById(inputId);

  if (field === null) {
    throw new Error(`FilePond crop input "${inputId}" was not found.`);
  }

  return field;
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
    return { element: target, input: snapshots.get(target) ?? rebuildInput(target) };
  }

  if (!target.matches('input[type="file"]')) {
    throw new Error(`Element "${id}" is not a file input.`);
  }

  const input = target.cloneNode();

  return { element: target.closest('file-pond') ?? wrap(target), input };
}

/**
 * Defines the `<file-pond>` element once. FilePond moves the attributes of the file input of each element to the
 * element and removes the input on connection, so a copy of the input of each element on the page is kept first, keyed
 * by the element, for `destroy()` to restore. An element connected later, such as one inserted by PJAX with the id of a
 * previous element, has no copy: its input is rebuilt from the attributes FilePond moved to it.
 */
function define() {
  if (defined) {
    return;
  }

  document.querySelectorAll('file-pond > input[type="file"][id]').forEach((input) => {
    snapshots.set(input.parentElement, input.cloneNode());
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

function configure(element, config, extensions, cropField) {
  const encoded = config.encoded === true;
  const controllers = [];
  const list = [...extensions];

  // Like the widget's `paste` property, paste is on unless the configuration sets it to `false`.
  if (config.paste !== false) {
    list.push(createPasteSource(element));
  }

  list.push(...createReplacingExtensions(element));

  if (encoded) {
    const { controller, extension } = mirrorValues(element);

    controllers.push(controller);
    list.push(extension);
  }

  element.extensions = list;
  element.EntryListView = { template: createTemplate(encoded, config.pdfPreview) };

  // Encoded payloads carry their crop in `metadata`; the crop field belongs to multipart mode.
  if (cropField !== null && !encoded) {
    controllers.push(syncCropField(element, cropField));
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
 * inputs are removed, the `<file-pond>` element is replaced by a copy of its original input, which FilePond had
 * removed, or by an input rebuilt from the element when the element was connected after the first `create()`, and
 * FilePond tears down the element's extensions. The attributes of the element, such as `class`, `form`, `style`,
 * `data-*` and `aria-*`, are kept for the element that `create()` builds around the input again; attributes that
 * FilePond manages or copies from the input are not.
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
 * field, which multipart mode writes, see {@link syncCropField}), `pdfPreview` (`{ height, labels }` of the PDF view,
 * or `null`), `paste` (`false` turns off pasting, see {@link createPasteSource}), `encoded`, `entries`, `locale`,
 * `noAttribution` and `workersUrl`.
 *
 * @param {string} id Input id.
 * @param {Object} [config] Widget configuration.
 * @returns {HTMLElement} FilePond element.
 * @throws {Error} When the input, an extension or the crop field cannot be resolved.
 */
export function create(id, config = {}) {
  const extensions = createExtensions(config);
  const cropField = findCropField(config);

  destroy(id);

  const { element, input } = mount(id);

  define();
  instances.set(id, { element, input, controllers: configure(element, config, extensions, cropField) });

  return element;
}

window.yii2FilePond = { create, destroy, get };
