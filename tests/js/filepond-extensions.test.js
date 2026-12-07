import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { createExtensionManager, createFilePondEntryTree, createFilePondExtensionSet } from 'filepond';

/**
 * Tests of the package's own FilePond extensions (`CropperTransform`, `CropFieldSync`) against the real FilePond entry
 * tree and extension manager, without the `<file-pond>` element, which jsdom cannot host.
 */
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
const { CropFieldSync, EXTENSIONS } = await import('../../src/asset/widget/filepond-widget.js');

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

  describe('CropFieldSync', () => {
    test('installs as a named view extension', () => {
      const element = document.createElement('input');
      const { manager } = createPond([[CropFieldSync, { element }]]);
      const set = createFilePondExtensionSet([[CropFieldSync, { element }]]);

      expect(manager.getExtensionProperties('CropFieldSync'), 'Props are addressed by name.').toEqual({ element });
      expect(set, 'The default extension set accepts it.').toContainEqual([CropFieldSync, { element }]);
    });

    test('writes the crops of the entries to the companion field', async () => {
      const element = document.createElement('input');
      const openEditor = vi.fn().mockResolvedValueOnce(CROP).mockResolvedValueOnce(null);
      const { entryTree } = createPond([[CropperTransform, { openEditor }], [CropFieldSync, { element }]]);

      entryTree.insertEntries([image('a.png', 'image/png', 3), image('b.png', 'image/png', 5)]);
      await vi.waitFor(() => expect(entryNamed(entryTree, 'b.png').extensionState.CropperTransform).toBeDefined());

      expect(element.value, 'Nothing is cropped yet.').toBe('');

      await edit(entryTree, 'b.png');
      await vi.waitFor(() => expect(element.value).not.toBe(''));

      expect(element.value, 'Every file is listed, uncropped ones with null.').toBe(
        JSON.stringify([
          { name: 'a.png', size: 3, crop: null },
          { name: 'b.png', size: 5, crop: CROP },
        ]),
      );

      await edit(entryTree, 'b.png');
      await vi.waitFor(() => expect(element.value).toBe(''));
    });

    test('lists files with the same name and size in list order', () => {
      const element = document.createElement('input');
      const { entryTree } = createPond([[CropFieldSync, { element }]]);

      entryTree.insertEntries([image('a.png', 'image/png', 3), image('a.png', 'image/png', 3)]);
      entryTree.updateEntry(entryTree.entries[1], { state: { crop: CROP } });

      expect(element.value).toBe(
        JSON.stringify([
          { name: 'a.png', size: 3, crop: null },
          { name: 'a.png', size: 3, crop: CROP },
        ]),
      );
    });

    test('leaves out entries without a file', () => {
      const element = document.createElement('input');
      const { entryTree } = createPond([[CropFieldSync, { element }]], [seeded('kept.png')]);

      entryTree.insertEntries([image('a.png', 'image/png', 3), image('b.png', 'image/png', 4)]);
      entryTree.insertEntries([{ name: 'blob.png', src: new Blob(['abc']) }]);
      entryTree.updateEntry(entryTree.entries[2], { state: { crop: CROP } });

      expect(entryTree.entries.map((entry) => entry.name), 'The list keeps every entry.').toEqual([
        'kept.png',
        'a.png',
        'b.png',
        'blob.png',
      ]);
      expect(element.value, 'Only entries holding a File are listed.').toBe(
        JSON.stringify([
          { name: 'a.png', size: 3, crop: null },
          { name: 'b.png', size: 4, crop: CROP },
        ]),
      );
    });

    test('empties the field when no file is cropped', () => {
      const element = document.createElement('input');
      const { entryTree } = createPond([[CropFieldSync, { element }]]);

      entryTree.insertEntries([image('a.png', 'image/png', 3), image('b.png', 'image/png', 4)]);
      entryTree.updateEntry(entryTree.entries[0], { state: { crop: CROP } });
      entryTree.updateEntry(entryTree.entries[0], { state: { crop: null } });

      expect(element.value).toBe('');
    });

    test('stops writing once destroyed', async () => {
      const element = document.createElement('input');
      const { entryTree, manager } = createPond([[CropFieldSync, { element }]]);

      manager.destroy();
      element.value = 'kept';
      entryTree.insertEntries([image('a.png')]);
      entryTree.updateEntry(entryTree.entries[0], { state: { crop: CROP } });
      await new Promise((resolve) => setTimeout(resolve, 50));

      expect(element.value).toBe('kept');
    });
  });

  describe('PHP-derived option keys', () => {
    test.each(Object.entries(DERIVED_OPTION_KEYS))('%s declares %j', (name, keys) => {
      const { manager } = createPond([EXTENSIONS[name]]);

      expect(Object.keys(manager.getExtensionProperties(name))).toEqual(expect.arrayContaining(keys));
    });
  });
});
