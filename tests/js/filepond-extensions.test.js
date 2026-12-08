import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { createExtension, createExtensionManager, createFilePondEntryTree, createFilePondExtensionSet } from 'filepond';
import { ValueCallbackStore } from 'filepond/extensions/value-callback-store.js';

/**
 * Tests of the package's own FilePond extensions (`CropperTransform`, `DisabledStateSync`), of the adapted FilePond
 * extensions (`ImageBitmapTransform`, the extensions that add entries, the paste source) and of the crop field
 * synchronisation against the real FilePond entry tree, extension manager, `ValueCallbackStore` and `ClipboardSource`,
 * without the `<file-pond>` element, which jsdom cannot host. A host element exposes `ValueCallbackStore`,
 * `currentEntries` and `on()` the way the FilePond element proxies them. `ImageBitmapTransform` is wrapped to record the
 * context it receives, because jsdom cannot decode images to run the transform itself. jsdom has no `ClipboardEvent`, so
 * paste events are plain cancelable events carrying a `clipboardData` object with `files` and `items`.
 */
const transform = vi.hoisted(() => ({ contexts: [] }));

vi.mock('filepond/extensions/image-bitmap-transform.js', async (importOriginal) => {
  const { ImageBitmapTransform } = await importOriginal();

  return {
    ImageBitmapTransform: Object.defineProperties(
      (context) => {
        transform.contexts.push(context);

        return ImageBitmapTransform(context);
      },
      { name: { value: ImageBitmapTransform.name }, type: { value: ImageBitmapTransform.type } },
    ),
  };
});

vi.mock('cropperjs', () => ({
  default: class FakeCropper {
    destroy() {}

    getCropperImage() {
      return null;
    }

    getCropperSelection() {
      return null;
    }
  },
}));

const { CropperTransform, createSettings } = await import('../../src/asset/cropper/filepond-cropper.js');
const {
  DisabledStateSync,
  EXTENSIONS,
  adaptExtension,
  createPasteSource,
  createReplacingExtensions,
  hasFocus,
  matchExtensionToType,
  syncCropField,
  toPastedFiles,
} = await import('../../src/asset/widget/filepond-widget.js');

/**
 * Option keys that `FilePond.php` derives from its typed properties, keyed by extension name. `FilePondTest` asserts
 * that the widget emits exactly these keys; this suite asserts that the installed FilePond extensions declare them.
 */
const DERIVED_OPTION_KEYS = JSON.parse(
  readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../support/extension-option-keys.json'), 'utf8'),
);

const CROP = { rect: { x: 1, y: 2, width: 30, height: 40 }, aspectRatio: null };

function image(name, type = 'image/png', size = 10) {
  return new File(['x'.repeat(size)], name, { type });
}

function createPond(extensions, entries = []) {
  const entryTree = createFilePondEntryTree();
  const manager = createExtensionManager({ entryTree });

  entryTree.entries = entries;
  manager.extensions = extensions;

  return { entryTree, manager };
}

function seeded(name) {
  return { name, size: 3, type: 'image/png', state: { value: `uploads/${name}` } };
}

function entryNamed(entryTree, name) {
  return entryTree.entries.find((entry) => entry.name === name);
}

async function edit(entryTree, name) {
  entryTree.updateEntry(entryNamed(entryTree, name), { state: { editMedia: true } });

  await vi.waitFor(() => {
    expect(entryNamed(entryTree, name).extensionState.CropperTransform.status.code).toBe('TRANSFORM_CANCEL');
  });
}

describe('FilePond extensions', () => {
  beforeEach(() => {
    globalThis.DataTransfer ??= class {};
  });

  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  describe('CropperTransform', () => {
    test('offers the edit action for raster images only', async () => {
      const { entryTree } = createPond([CropperTransform]);

      entryTree.insertEntries([
        image('photo.png'),
        image('vector.svg', 'image/svg+xml'),
        image('note.txt', 'text/plain'),
      ]);

      await vi.waitFor(() => {
        const actions = entryTree.entries.map((entry) => entry.extensionState.CropperTransform?.actions);

        expect(actions).toEqual([['editMedia'], [], []]);
      });
    });

    test('stores the edited crop in the entry state without changing the file', async () => {
      const openEditor = vi.fn(async () => CROP);
      const props = { aspectRatio: '1:1', labels: { apply: 'Aplicar' }, openEditor };
      const { entryTree } = createPond([[CropperTransform, props]]);
      const file = image('photo.png');

      entryTree.insertEntries([file]);
      await vi.waitFor(() => expect(entryNamed(entryTree, 'photo.png').extensionState.CropperTransform).toBeDefined());
      await edit(entryTree, 'photo.png');

      const [editedFile, settings, previousCrop, signal] = openEditor.mock.calls[0];

      expect(entryNamed(entryTree, 'photo.png').state.crop, 'Crop must be stored.').toEqual(CROP);
      expect(entryNamed(entryTree, 'photo.png').file, 'The file must stay untouched.').toBe(file);
      expect(editedFile, 'The editor receives the file.').toBe(file);
      expect(settings, 'The editor receives normalized settings.').toEqual(
        createSettings({ aspectRatio: '1:1', labels: { apply: 'Aplicar' } }),
      );
      expect(previousCrop, 'There is no previous crop.').toBeNull();
      expect(signal, 'The editor receives the task signal.').toBeInstanceOf(AbortSignal);
    });

    test('passes the previous crop and clears it on reset', async () => {
      const openEditor = vi.fn().mockResolvedValueOnce(CROP).mockResolvedValueOnce(null);
      const { entryTree } = createPond([[CropperTransform, { openEditor }]]);

      entryTree.insertEntries([image('photo.png')]);
      await vi.waitFor(() => expect(entryNamed(entryTree, 'photo.png').extensionState.CropperTransform).toBeDefined());
      await edit(entryTree, 'photo.png');
      await edit(entryTree, 'photo.png');

      expect(openEditor.mock.calls[1][2], 'The stored crop is restored.').toEqual(CROP);
      expect(entryNamed(entryTree, 'photo.png').state.crop, 'Reset clears the crop.').toBeNull();
    });

    test('keeps the crop when editing is cancelled', async () => {
      const openEditor = vi.fn().mockResolvedValueOnce(CROP).mockResolvedValueOnce(undefined);
      const { entryTree } = createPond([[CropperTransform, { openEditor }]]);

      entryTree.insertEntries([image('photo.png')]);
      await vi.waitFor(() => expect(entryNamed(entryTree, 'photo.png').extensionState.CropperTransform).toBeDefined());
      await edit(entryTree, 'photo.png');
      await edit(entryTree, 'photo.png');

      expect(entryNamed(entryTree, 'photo.png').state.crop).toEqual(CROP);
    });

    test('opens the Cropper.js dialog by default', async () => {
      HTMLDialogElement.prototype.showModal = vi.fn();
      HTMLDialogElement.prototype.close = vi.fn();
      URL.createObjectURL = vi.fn(() => 'blob:filepond');
      URL.revokeObjectURL = vi.fn();

      const { entryTree } = createPond([CropperTransform]);

      entryTree.insertEntries([image('photo.png')]);
      await vi.waitFor(() => expect(entryNamed(entryTree, 'photo.png').extensionState.CropperTransform).toBeDefined());
      entryTree.updateEntry(entryNamed(entryTree, 'photo.png'), { state: { editMedia: true } });
      await vi.waitFor(() => expect(document.querySelector('dialog.yii2-filepond-cropper')).not.toBeNull());
      document.querySelector('.yii2-filepond-cropper__button').click();
      await vi.waitFor(() => {
        expect(entryNamed(entryTree, 'photo.png').extensionState.CropperTransform.status.code).toBe('TRANSFORM_CANCEL');
      });

      expect(entryNamed(entryTree, 'photo.png').state.crop).toBeUndefined();

      delete HTMLDialogElement.prototype.showModal;
      delete HTMLDialogElement.prototype.close;
    });
  });

  describe('crop field', () => {
    /**
     * Creates a host element on a real entry tree and extension manager with FilePond's `ValueCallbackStore`, whose
     * `onChange` records each posted list the way FilePond's element handler sets its form value.
     */
    function createHost(entries = []) {
      const posted = [];
      const post = vi.fn((list) => posted.push([...list]));
      const { entryTree, manager } = createPond([[ValueCallbackStore, { onChange: post }]], entries);
      const host = document.createElement('div');
      const field = document.createElement('input');

      Object.defineProperties(host, {
        currentEntries: { get: () => entryTree.entries },
        ValueCallbackStore: {
          get: () => manager.getExtensionProperties('ValueCallbackStore'),
          set: (props) => manager.setExtensionProperties('ValueCallbackStore', props),
        },
      });
      host.on = entryTree.on;

      return { entryTree, field, host, manager, post, posted };
    }

    function names(list) {
      return list.map((value) => (value instanceof File ? value.name : value));
    }

    function listed(field) {
      return field.value === '' ? [] : JSON.parse(field.value).map(({ name, crop }) => [name, crop !== null]);
    }

    function byName(entryTree, name) {
      return entryTree.entries.find((entry) => entry.name === name);
    }

    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    test('pins the FilePond value handler the field depends on', () => {
      const { entryTree, host, post, posted } = createHost();
      const files = [image('a.png'), image('b.png')];

      expect(typeof host.ValueCallbackStore.onChange, 'The handler is readable from the store.').toBe('function');
      expect(host.ValueCallbackStore.onChange, 'It is the handler set on the store.').toBe(post);

      entryTree.insertEntries(files);
      vi.runAllTimers();

      expect(posted.at(-1), 'The entries post their own File objects in list order.').toEqual(files);
      expect(posted.at(-1)[0], 'The File objects are those of the entries.').toBe(entryTree.entries[0].file);

      const calls = post.mock.calls.length;

      entryTree.updateEntry(entryTree.entries[0], { state: { crop: CROP } });
      vi.runAllTimers();

      expect(post.mock.calls.length, 'An unchanged list is not posted again.').toBe(calls);

      entryTree.sortEntries((left, right) => right.name.localeCompare(left.name));

      expect(names(posted.at(-1)), 'A change right after another is debounced.').toEqual(['a.png', 'b.png']);

      vi.runAllTimers();

      expect(names(posted.at(-1)), 'The deferred call posts the new order.').toEqual(['b.png', 'a.png']);
    });

    test('follows the list FilePond posts through its debounce', () => {
      const { entryTree, field, host, posted } = createHost();

      syncCropField(host, field);
      entryTree.insertEntries([image('a.png', 'image/png', 3), image('b.png', 'image/png', 3), image('c.png', 'image/png', 3)]);
      vi.runAllTimers();
      entryTree.updateEntry(byName(entryTree, 'b.png'), { state: { crop: CROP } });

      expect(listed(field), 'A crop applies at once.').toEqual([
        ['a.png', false],
        ['b.png', true],
        ['c.png', false],
      ]);

      entryTree.sortEntries((left, right) => right.name.localeCompare(left.name));
      entryTree.sortEntries((left, right) => (left.name === 'b.png' ? -1 : right.name === 'b.png' ? 1 : 0));

      expect(entryTree.entries.map((entry) => entry.name), 'The entries are reordered.').toEqual(['b.png', 'c.png', 'a.png']);
      expect(names(posted.at(-1)), 'FilePond still posts the previous order.').toEqual(['a.png', 'b.png', 'c.png']);
      expect(listed(field).map(([name]) => name), 'The field lists what is posted.').toEqual(names(posted.at(-1)));
      expect(listed(field).find(([name]) => name === 'b.png'), 'The crop stays with its file.').toEqual(['b.png', true]);

      vi.runAllTimers();

      expect(listed(field)).toEqual([
        ['b.png', true],
        ['c.png', false],
        ['a.png', false],
      ]);
      expect(names(posted.at(-1))).toEqual(['b.png', 'c.png', 'a.png']);
    });

    test('keeps the crop of a file removed before FilePond posts again', () => {
      const { entryTree, field, host, posted } = createHost();

      syncCropField(host, field);
      entryTree.insertEntries([image('a.png'), image('b.png')]);
      vi.runAllTimers();
      entryTree.updateEntry(byName(entryTree, 'a.png'), { state: { crop: CROP } });
      entryTree.insertEntries([image('c.png')]);
      entryTree.removeEntries(byName(entryTree, 'a.png').id);

      expect(names(posted.at(-1)), 'The removed file is still posted.').toEqual(['a.png', 'b.png']);
      expect(listed(field)).toEqual([
        ['a.png', true],
        ['b.png', false],
      ]);

      vi.runAllTimers();

      expect(names(posted.at(-1))).toEqual(['b.png', 'c.png']);
      expect(field.value, 'Nothing posted is cropped.').toBe('');
    });

    test('stops writing the field once aborted while FilePond keeps posting', () => {
      const { entryTree, field, host, post } = createHost();
      const controller = syncCropField(host, field);

      entryTree.insertEntries([image('a.png'), image('b.png')]);
      vi.runAllTimers();
      entryTree.updateEntry(byName(entryTree, 'a.png'), { state: { crop: CROP } });

      const value = field.value;

      controller.abort();
      entryTree.updateEntry(byName(entryTree, 'b.png'), { state: { crop: CROP } });

      expect(field.value, 'A crop change is no longer written.').toBe(value);

      entryTree.removeEntries(byName(entryTree, 'b.png').id);
      vi.runAllTimers();

      expect(post, 'FilePond posts the new list.').toHaveBeenLastCalledWith([byName(entryTree, 'a.png').file]);
      expect(field.value, 'A posted list is no longer written.').toBe(value);
    });

    test('starts from the files FilePond already posts', () => {
      const { entryTree, field, host, post } = createHost();

      entryTree.insertEntries([image('a.png'), image('b.png')]);
      entryTree.updateEntry(entryTree.entries[1], { state: { crop: CROP } });
      vi.runAllTimers();

      const calls = post.mock.calls.length;

      syncCropField(host, field);

      expect(post.mock.calls.length, 'FilePond does not post an unchanged list again.').toBe(calls);
      expect(listed(field)).toEqual([
        ['a.png', false],
        ['b.png', true],
      ]);

      entryTree.removeEntries(entryTree.entries[0].id);
      vi.runAllTimers();

      expect(post, 'FilePond\'s handler keeps posting.').toHaveBeenLastCalledWith([entryTree.entries[0].file]);
      expect(listed(field)).toEqual([['b.png', true]]);
    });
  });

  describe('DisabledStateSync', () => {
    test('installs as a named view extension', () => {
      const onChange = vi.fn();
      const { manager } = createPond([[DisabledStateSync, { onChange }]]);
      const set = createFilePondExtensionSet([[DisabledStateSync, { onChange }]]);

      expect(manager.getExtensionProperties('DisabledStateSync'), 'Props are addressed by name.').toEqual({
        disabled: false,
        onChange,
      });
      expect(set, 'The default extension set accepts it as a view.').toContainEqual([DisabledStateSync, { onChange }]);
    });

    test('reports the disabled state FilePond propagates, synchronously', () => {
      const onChange = vi.fn();
      const { manager } = createPond([[DisabledStateSync, { onChange }]]);

      expect(onChange.mock.calls, 'The initial state is enabled.').toEqual([[false]]);

      manager.propagateExtensionProperty('disabled', true);

      expect(onChange.mock.calls.at(-1), 'A disabled element is reported at once.').toEqual([true]);

      manager.propagateExtensionProperty('disabled', false);

      expect(onChange.mock.calls.at(-1)).toEqual([false]);
    });

    test('reports a state propagated before it was installed', () => {
      const onChange = vi.fn();
      const { manager } = createPond([]);

      manager.propagateExtensionProperty('disabled', true);
      manager.extensions = [[DisabledStateSync, { onChange }]];

      expect(onChange.mock.calls.at(-1)).toEqual([true]);
    });

    test('stops reporting once destroyed', () => {
      const onChange = vi.fn();
      const { manager } = createPond([[DisabledStateSync, { onChange }]]);

      manager.destroy();
      manager.propagateExtensionProperty('disabled', true);

      expect(onChange.mock.calls).toEqual([[false]]);
    });

    test('installs without a callback', () => {
      expect(() => createPond([DisabledStateSync]).manager.propagateExtensionProperty('disabled', true)).not.toThrow();
    });
  });

  describe('adaptExtension', () => {
    test('adapts the context and the props of each instance', () => {
      const received = [];
      const Probe = createExtension({
        name: 'Probe',
        type: 'view',
        props: { value: 0 },
        factory: ({ didSetProps }, context) => {
          received.push(context.marker);
          didSetProps(({ value }) => received.push(value));

          return { destroy() {} };
        },
      });
      const Adapted = adaptExtension(Probe, {
        context: (manager) => ({ ...manager, marker: 'adapted' }),
        props: (values) => ({ ...values, value: values.value * 10 }),
      });
      const { manager } = createPond([[Adapted, { value: 2 }]]);

      manager.setExtensionProperties('Probe', { value: 3 });

      expect([Adapted.name, Adapted.type], 'The name and type are kept.').toEqual(['Probe', 'view']);
      expect(received, 'The instance gets the adapted context and props.').toEqual(['adapted', 0, 20, 30]);
      expect(manager.getExtensionProperties('Probe')).toEqual({ value: 30 });
    });
  });

  describe('ImageBitmapTransform', () => {
    const SKIP = { shouldTransform: () => false };

    function installTransform(props = SKIP) {
      transform.contexts = [];

      const pond = createPond([[EXTENSIONS.ImageBitmapTransform, props]]);

      pond.entryTree.insertEntries([image('photo.png', 'text/plain', 3)]);

      return { ...pond, context: transform.contexts[0] };
    }

    test('names a file of a new type after the type', () => {
      const { context, entryTree } = installTransform();
      const webp = new File(['webp'], 'photo.png', { type: 'image/webp', lastModified: 7 });

      context.updateEntry(entryTree.entries[0], { file: webp }, { state: { transformImage: null } });

      const [{ file, name, type }] = entryTree.entries;

      expect([file.name, file.type, file.lastModified], 'The file is renamed.').toEqual(['photo.webp', 'image/webp', 7]);
      expect([name, type], 'The entry follows its file.').toEqual(['photo.webp', 'image/webp']);
    });

    test('keeps the file of an update that does not change the type', () => {
      const { context, entryTree } = installTransform();
      const same = new File(['same'], 'photo.png', { type: 'text/plain' });

      context.updateEntry(entryTree.entries[0], { file: same });

      expect(entryTree.entries[0].file).toBe(same);
    });

    test('passes updates without a file unchanged', () => {
      const { context, entryTree } = installTransform();
      const update = { state: { marker: 1 } };

      context.updateEntry(entryTree.entries[0], update);

      expect(entryTree.entries[0].state.marker).toBe(1);
      expect(entryTree.entries[0].name).toBe('photo.png');
    });

    test('passes its options to FilePond', () => {
      const { manager } = installTransform({ ...SKIP, type: 'image/webp', width: 1600 });

      expect(manager.getExtensionProperties('ImageBitmapTransform')).toEqual(
        expect.objectContaining({ type: 'image/webp', width: 1600 }),
      );
    });

    test.each([
      ['image/webp', 'photo.png', 'photo.webp'],
      ['image/jpeg', 'photo.png', 'photo.jpg'],
      ['image/png', 'photo.jpeg', 'photo.png'],
      ['image/png', 'archive.tar.gif', 'archive.tar.png'],
      ['image/webp', 'photo', 'photo.webp'],
    ])('names a %s file made from %s as %s', (type, name, expected) => {
      const file = new File(['x'], name, { type });

      expect(matchExtensionToType(file, new File(['y'], name, { type: 'image/gif' })).name).toBe(expected);
    });

    test.each([
      ['the same type', 'image/png', 'image/png'],
      ['a type without an extension', '', 'image/png'],
    ])('keeps a file of %s', (_label, type, sourceType) => {
      const file = new File(['x'], 'photo.png', { type });

      expect(matchExtensionToType(file, new Blob(['y'], { type: sourceType }))).toBe(file);
    });
  });

  describe('replacing extensions', () => {
    const ONE = { maxFiles: 1 };
    const MANY = { maxFiles: Infinity };

    function fileInput(files) {
      const input = document.createElement('input');

      input.type = 'file';
      Object.defineProperty(input, 'files', { configurable: true, value: files });

      return input;
    }

    function createReplacingPond(element, entries = [seeded('kept.png')]) {
      const input = fileInput([]);
      const list = document.createElement('div');
      const callbacks = {};

      for (const name of [
        'AbortTask',
        'GetEntryExtensionState',
        'InsertEntries',
        'PushTask',
        'RemoveEntries',
        'SetEntries',
        'SetEntryExtensionState',
        'UpdateEntry',
      ]) {
        list[`set${name}Callback`] = (callback) => {
          callbacks[name] = callback;
        };
      }

      Object.assign(list, { onInsertEntry() {}, onRemoveEntry() {}, onSetEntries() {} });

      const pond = createPond(createReplacingExtensions(element), entries);

      pond.manager.setExtensionProperties('FileInputSource', { element: input });
      pond.manager.setExtensionProperties('EntryListView', { element: list, drop: true });

      return { ...pond, callbacks, input, list };
    }

    function names(entryTree) {
      return entryTree.entries.map((entry) => entry.name);
    }

    test('adapts the four default extensions that read `preventAddEntries`', () => {
      const extensions = createReplacingExtensions(ONE);

      expect(extensions.map(({ name, type }) => [name, type])).toEqual([
        ['FileInputSource', 'source'],
        ['EntryListView', 'view'],
        ['SourceDescriptionView', 'view'],
        ['SourceListView', 'view'],
      ]);
    });

    test('replaces the entry with a picked file in single-file mode', async () => {
      const { entryTree, input } = createReplacingPond(ONE);

      await vi.waitFor(() => expect(names(entryTree)).toEqual(['kept.png']));
      Object.defineProperty(input, 'files', { value: [image('new.png')] });
      input.dispatchEvent(new Event('change'));

      expect(names(entryTree)).toEqual(['new.png']);
    });

    test('replaces the entry with a dropped file in single-file mode', () => {
      const { callbacks, entryTree } = createReplacingPond(ONE);

      callbacks.InsertEntries({ src: image('dropped.png'), origin: 'drop' }, 1);

      expect(names(entryTree)).toEqual(['dropped.png']);
    });

    test('keeps the entry when nothing is inserted in single-file mode', async () => {
      const { callbacks, entryTree } = createReplacingPond(ONE);

      callbacks.InsertEntries([]);
      await new Promise((resolve) => setTimeout(resolve, 20));

      expect(names(entryTree), 'The empty insertion of the file input keeps the entry.').toEqual(['kept.png']);
    });

    test('adds files next to the entries in multiple mode', () => {
      const { callbacks, entryTree, input } = createReplacingPond(MANY);

      Object.defineProperty(input, 'files', { value: [image('a.png')] });
      input.dispatchEvent(new Event('change'));
      callbacks.InsertEntries({ src: image('b.png'), origin: 'drop' });

      expect(names(entryTree)).toEqual(['a.png', 'kept.png', 'b.png']);
    });

    test('keeps adding enabled in single-file mode', () => {
      const { input, list, manager } = createReplacingPond(ONE);

      manager.propagateExtensionProperty('preventAddEntries', true);

      expect(
        ['FileInputSource', 'EntryListView', 'SourceDescriptionView', 'SourceListView'].map(
          (name) => manager.getExtensionProperties(name).preventAddEntries,
        ),
        'No extension prevents adding.',
      ).toEqual([false, false, false, false]);
      expect([input.disabled, list.drop], 'The file input and dropping stay enabled.').toEqual([false, true]);
    });

    test('keeps preventing additions to a full list in multiple mode', () => {
      const { input, list, manager } = createReplacingPond({ maxFiles: 2 });

      manager.propagateExtensionProperty('preventAddEntries', true);

      expect(manager.getExtensionProperties('SourceListView').preventAddEntries).toBe(true);
      expect([input.disabled, list.drop]).toEqual([true, false]);
    });
  });

  describe('paste source', () => {
    /**
     * Returns a focusable element standing in for the FilePond element, attached to the page.
     */
    function createHost(maxFiles = Infinity, parent = document.body) {
      const host = document.createElement('div');

      host.tabIndex = 0;
      host.maxFiles = maxFiles;
      parent.append(host);

      return host;
    }

    function createPastePond(host, entries = []) {
      return createPond([createPasteSource(host)], entries);
    }

    /**
     * Dispatches a paste event at the focused element, as the browser does, and returns it.
     */
    function paste(files, items = files.map(() => ({ kind: 'file' }))) {
      const event = new Event('paste', { bubbles: true, cancelable: true });

      Object.defineProperty(event, 'clipboardData', { value: { files, items } });
      document.activeElement.dispatchEvent(event);

      return event;
    }

    function names(entryTree) {
      return entryTree.entries.map((entry) => entry.name);
    }

    test('adapts FilePond\'s clipboard source with the focus rule', () => {
      const host = createHost();
      const [source, props] = createPasteSource(host);

      expect([source.name, source.type], 'The source replaces FilePond\'s by name.').toEqual([
        'ClipboardSource',
        'source',
      ]);
      expect(Object.keys(props), 'Only the paste decision is set.').toEqual(['shouldHandlePaste']);
    });

    test('inserts the pasted files of the focused element, in clipboard order, and cancels the paste', () => {
      const host = createHost();
      const { entryTree } = createPastePond(host, [seeded('kept.png')]);
      const files = [image('a.png'), image('b.png')];

      host.focus();

      const event = paste(files, [{ kind: 'string' }, { kind: 'file' }, { kind: 'file' }]);

      expect(event.defaultPrevented, 'A handled paste is cancelled.').toBe(true);
      expect(names(entryTree), 'Pasted files are added after the entries.').toEqual(['kept.png', 'a.png', 'b.png']);
      expect(entryTree.entries.slice(1).map(({ file, origin }) => [file, origin]), 'Each entry holds its file.').toEqual(
        files.map((file) => [file, 'clipboard']),
      );
    });

    test('takes a paste while a descendant of the element has the focus', () => {
      const host = createHost();
      const button = document.createElement('button');
      const { entryTree } = createPastePond(host);

      host.append(button);
      button.focus();

      expect(paste([image('a.png')]).defaultPrevented).toBe(true);
      expect(names(entryTree)).toEqual(['a.png']);
    });

    test.each([
      ['a text field', () => document.body.appendChild(document.createElement('input'))],
      ['another element', () => createHost()],
      ['nothing', () => document.body],
    ])('leaves a paste alone while %s has the focus', (_label, create) => {
      const host = createHost();
      const { entryTree } = createPastePond(host);
      const other = create();

      other.focus();

      expect(document.activeElement, 'The focus is outside the element.').toBe(other);
      expect(paste([image('a.png')]).defaultPrevented, 'The paste is not cancelled.').toBe(false);
      expect(names(entryTree)).toEqual([]);
    });

    test('leaves a paste without files alone', () => {
      const host = createHost();
      const { entryTree } = createPastePond(host);

      host.focus();

      expect(paste([], [{ kind: 'string' }]).defaultPrevented).toBe(false);
      expect(names(entryTree)).toEqual([]);
    });

    test('leaves a paste alone while the focused element is disabled', () => {
      const host = createHost();
      const { entryTree } = createPastePond(host);
      const matches = vi.spyOn(host, 'matches').mockReturnValue(true);

      host.focus();

      expect(paste([image('a.png')]).defaultPrevented).toBe(false);
      expect(matches, 'The disabled state is read from the element.').toHaveBeenCalledWith(':disabled');
      expect(names(entryTree)).toEqual([]);
    });

    test('replaces the entry with the pasted file in single-file mode', () => {
      const host = createHost(1);
      const { entryTree, manager } = createPastePond(host, [seeded('kept.png')]);

      manager.propagateExtensionProperty('preventAddEntries', true);
      host.focus();

      expect(manager.getExtensionProperties('ClipboardSource').preventAddEntries, 'Adding stays enabled.').toBe(false);
      expect(paste([image('new.png')]).defaultPrevented).toBe(true);
      expect(names(entryTree)).toEqual(['new.png']);
    });

    test('keeps the entry of a single-file element when the clipboard holds no readable file', () => {
      const host = createHost(1);
      const { entryTree } = createPastePond(host, [seeded('kept.png')]);

      host.focus();
      paste([], [{ kind: 'file' }]);

      expect(names(entryTree)).toEqual(['kept.png']);
    });

    test('leaves a paste alone while the list that accepts several files is full', () => {
      const host = createHost(2);
      const { entryTree, manager } = createPastePond(host, [seeded('a.png'), seeded('b.png')]);

      manager.propagateExtensionProperty('preventAddEntries', true);
      host.focus();

      expect(paste([image('c.png')]).defaultPrevented).toBe(false);
      expect(names(entryTree)).toEqual(['a.png', 'b.png']);
    });

    test('stops listening once destroyed', () => {
      const host = createHost();
      const { entryTree, manager } = createPastePond(host);

      manager.destroy();
      host.focus();

      expect(paste([image('a.png')]).defaultPrevented).toBe(false);
      expect(names(entryTree)).toEqual([]);
    });

    test('reads the focus of the shadow root that holds the element', () => {
      const outer = document.createElement('div');

      document.body.append(outer);

      const root = outer.attachShadow({ mode: 'open' });
      const host = createHost(Infinity, root);
      const other = createHost(Infinity, root);

      host.focus();

      expect(document.activeElement, 'The document reports the outer host.').toBe(outer);
      expect(hasFocus(host), 'The shadow root reports the element.').toBe(true);

      other.focus();

      expect(hasFocus(host)).toBe(false);
    });

    test('reports no focus for an element outside the page', () => {
      expect(hasFocus(document.createElement('div'))).toBe(false);
    });

    test.each([
      ['photo.png', 'image/png', 'photo.png'],
      ['', 'image/png', 'image.png'],
      ['', 'image/jpeg', 'image.jpg'],
      ['', 'application/pdf', 'file.pdf'],
      ['', '', 'file'],
    ])('names a pasted file %j of type %j as %j', (name, type, expected) => {
      const file = new File(['data'], name, { type, lastModified: 7 });
      const [pasted] = toPastedFiles({ files: [file] });

      expect(pasted.name).toBe(expected);
      expect([pasted.type, pasted.lastModified, pasted.size], 'Type, date and content are kept.').toEqual([type, 7, 4]);
    });

    test('keeps a named pasted file as given', () => {
      const file = image('photo.png');

      expect(toPastedFiles({ files: [file] })[0]).toBe(file);
    });
  });

  describe('PHP-derived option keys', () => {
    test.each(Object.entries(DERIVED_OPTION_KEYS))('%s declares %j', (name, keys) => {
      const { manager } = createPond([EXTENSIONS[name]]);

      expect(Object.keys(manager.getExtensionProperties(name))).toEqual(expect.arrayContaining(keys));
    });
  });
});
