import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { withNodeTree } from 'filepond/templates';
import { DataURLStore } from 'filepond/extensions/data-url-store.js';
import { FileExtensionValidator } from 'filepond/extensions/file-extension-validator.js';
import { FileMimeTypeValidator } from 'filepond/extensions/file-mime-type-validator.js';
import { FileNameTransform } from 'filepond/extensions/file-name-transform.js';
import { FileSizeValidator } from 'filepond/extensions/file-size-validator.js';
import { ImageBitmapTransform } from 'filepond/extensions/image-bitmap-transform.js';
import { ListCountValidator } from 'filepond/extensions/list-count-validator.js';
import { ListSizeValidator } from 'filepond/extensions/list-size-validator.js';
import { MediaResolutionValidator } from 'filepond/extensions/media-resolution-validator.js';
import { locale as enGB } from 'filepond/locales/en-gb.js';

/**
 * Unit tests for the widget runtime (`src/asset/widget/filepond-widget.js`).
 *
 * jsdom cannot construct the real `<file-pond>` element, so `defineFilePond` registers a fake element that reproduces
 * what the runtime relies on: on connection it moves the attributes of the slotted file input to the host and removes
 * the input, and like FilePond 5.0.5 it declares a `locale` setter without a getter. `connectedAttributes` records the
 * attributes the host had when it connected, before the input attributes were moved. Like FilePond it returns its form
 * owner from `form`, honoring the `form` attribute, counts its `checkValidity()` calls in `validityChecks`, publishes
 * entry tree events to the listeners of `on()` (`publish()` emits one) and, on every connection, sets its own
 * `ValueCallbackStore` with a fresh `onChange` handler (`pond.store()` builds it, `ownStore` keeps it). Every other
 * property the runtime sets is recorded as a plain property. Custom elements cannot be undefined, so each test starts
 * with the fake element inactive until the runtime calls `defineFilePond`, which then upgrades the elements on the page.
 */
const pond = vi.hoisted(() => ({ defined: false, store: null }));

vi.mock('cropperjs', () => ({ default: class {} }));

vi.mock('filepond', async (importOriginal) => {
  class FakePond extends HTMLElement {
    currentEntries = [];

    listeners = [];

    localeCalls = [];

    validityChecks = 0;

    checkValidity() {
      this.validityChecks += 1;
    }

    on(event, callback) {
      const listener = { event, callback };

      this.listeners.push(listener);

      return () => {
        this.listeners = this.listeners.filter((item) => item !== listener);
      };
    }

    publish(event, value) {
      this.listeners.filter((listener) => listener.event === event).forEach(({ callback }) => callback(value));
    }

    connectedCallback() {
      if (!pond.defined) {
        return;
      }

      this.ownStore = pond.store();
      this.ValueCallbackStore = this.ownStore;

      const input = this.querySelector('input[type="file"]');

      if (input === null) {
        return;
      }

      this.connectedAttributes = this.getAttributeNames();

      for (const name of ['id', 'name', 'accept', 'required', 'disabled']) {
        if (input.hasAttribute(name)) {
          this.setAttribute(name, input.getAttribute(name));
        }
      }

      this.multiple = input.multiple;
      input.remove();
    }

    set locale(value) {
      this.localeCalls.push([this, value]);
    }

    get form() {
      const id = this.getAttribute('form');

      return (id === null ? this.closest('form') : document.getElementById(id)) ?? undefined;
    }
  }

  return {
    ...(await importOriginal()),
    defineFilePond: vi.fn(() => {
      pond.defined = true;

      if (customElements.get('file-pond') === undefined) {
        customElements.define('file-pond', FakePond);
      } else {
        document.querySelectorAll('file-pond').forEach((element) => element.connectedCallback());
      }
    }),
  };
});

const MARKUP = '<form>'
  + '<file-pond class="filepond avatar"><input type="file" id="avatar" name="User[avatar]" accept="image/*" required>'
  + '</file-pond>'
  + '<file-pond class="filepond"><input type="file" id="gallery" name="User[gallery][]" data-origin="server" multiple>'
  + '</file-pond>'
  + '<input type="hidden" id="avatar-crop" name="User[avatar_crop]">'
  + '</form>';

async function load() {
  vi.resetModules();

  const runtime = await import('../../src/asset/widget/filepond-widget.js');
  const { defineFilePond } = await import('filepond');
  const { CropperTransform } = await import('../../src/asset/cropper/filepond-cropper.js');
  const { PdfPreview } = await import('../../src/asset/pdf/filepond-pdf-preview.js');

  return { CropperTransform, PdfPreview, defineFilePond, runtime };
}

/**
 * Returns the PDF view node of a template, or `undefined` when the template has none.
 */
function pdfView(template) {
  return withNodeTree(template).find('entry-pdf-preview').unwrap();
}

/**
 * Returns the attributes the PDF view of a template renders for a seeded PDF entry, in a browser with a PDF viewer.
 */
function pdfViewAttributes(template) {
  Object.defineProperty(navigator, 'pdfViewerEnabled', { configurable: true, value: true });

  try {
    return pdfView(template).attrs({
      entry: { type: 'application/pdf', extensionState: { PdfPreview: { src: 'https://example.test/a.pdf' } } },
    });
  } finally {
    delete navigator.pdfViewerEnabled;
  }
}

function nodeExists(template, key) {
  return withNodeTree(template).find(key).unwrap() !== undefined;
}

/**
 * Names of FilePond's default extensions that every element receives adapted, so that a new file replaces the entry of
 * a single-file element.
 */
const REPLACING = ['FileInputSource', 'EntryListView', 'SourceDescriptionView', 'SourceListView'];

/**
 * Returns the extensions of an element without the adapted default extensions and the paste source.
 */
function configuredExtensions(element) {
  return element.extensions.filter(
    (extension) => !REPLACING.includes(extension.name) && pasteSource([extension]) === undefined,
  );
}

/**
 * Returns the paste source tuple of an extension list, `[ClipboardSource, props]`, or `undefined`.
 */
function pasteSource(extensions) {
  return extensions.find((extension) => Array.isArray(extension) && extension[0].name === 'ClipboardSource');
}

describe('filepond-widget', () => {
  beforeEach(() => {
    pond.defined = false;
    pond.store = () => ({ onChange: vi.fn() });
    document.body.innerHTML = MARKUP;
  });

  afterEach(() => {
    delete window.yii2FilePond;
    document.body.innerHTML = '';
  });

  describe('runtime', () => {
    test('exposes create, destroy and get', async () => {
      const { runtime } = await load();

      expect(window.yii2FilePond).toEqual({ create: runtime.create, destroy: runtime.destroy, get: runtime.get });
    });

    test('registers the supported extensions', async () => {
      const { runtime } = await load();
      const { ImageBitmapTransform: transform, ...extensions } = runtime.EXTENSIONS;

      expect(extensions).toEqual({
        FileExtensionValidator,
        FileMimeTypeValidator,
        FileNameTransform,
        FileSizeValidator,
        ListCountValidator,
        ListSizeValidator,
        MediaResolutionValidator,
      });
      expect(transform, 'The image transform renames its output.').not.toBe(ImageBitmapTransform);
      expect([transform.name, transform.type], 'It replaces FilePond\'s transform.').toEqual([
        'ImageBitmapTransform',
        'transform',
      ]);
      expect(Object.isFrozen(runtime.EXTENSIONS), 'The registry must be read-only.').toBe(true);
    });
  });

  describe('create', () => {
    test('mounts the server-rendered element', async () => {
      const { defineFilePond, runtime } = await load();
      const form = document.querySelector('form');

      const element = runtime.create('avatar');

      expect(element.localName, 'The `<file-pond>` element is returned.').toBe('file-pond');
      expect(element, 'The element stays in place.').toBe(form.firstElementChild);
      expect(element.className, 'Host classes are kept.').toBe('filepond avatar');
      expect(document.getElementById('avatar'), 'The id moves to the host.').toBe(element);
      expect(element.querySelector('input'), 'FilePond removes the input.').toBeNull();
      expect(runtime.get('avatar'), 'The instance is stored by id.').toBe(element);
      expect(defineFilePond, 'The element is defined without global options.').toHaveBeenCalledExactlyOnceWith({});
    });

    test('defines the element once for every instance', async () => {
      const { defineFilePond, runtime } = await load();

      const avatar = runtime.create('avatar');
      const gallery = runtime.create('gallery');

      expect(defineFilePond).toHaveBeenCalledOnce();
      expect(gallery.localName, 'An upgraded element is mounted.').toBe('file-pond');
      expect(gallery, 'Each id gets its own element.').not.toBe(avatar);
      expect(runtime.get('avatar'), 'The first instance stays stored.').toBe(avatar);
      expect(runtime.get('gallery'), 'The second instance is stored.').toBe(gallery);
    });

    test('applies the default configuration', async () => {
      const { runtime } = await load();

      const element = runtime.create('avatar');

      expect(configuredExtensions(element), 'No extension is configured.').toEqual([]);
      expect(nodeExists(element.EntryListView.template, 'entry-store-state'), 'The store state stays.').toBe(true);
      expect(element.ValueCallbackStore, 'Multipart keeps FilePond\'s own value handler.').toBe(element.ownStore);
      expect(element.workersURL, 'FilePond keeps its blob workers.').toBeUndefined();
      expect(element.noAttribution, 'The attribution is shown.').toBe(false);
      expect(element.locale, 'The English locale is the default.').toBe(enGB);
      expect(element.entries, 'No entry is seeded.').toEqual([]);
    });

    test('ignores missing configuration values', async () => {
      const { runtime } = await load();

      const element = runtime.create('avatar', { entries: null, extensions: null, locale: null });

      expect(configuredExtensions(element)).toEqual([]);
      expect(element.entries).toEqual([]);
      expect(element.locale).toBe(enGB);
    });

    test('resolves the configured extensions in configuration order', async () => {
      const { runtime } = await load();
      const size = { maxSize: 1024 };
      const transform = { width: 100 };

      const extensions = { ImageBitmapTransform: transform, FileSizeValidator: size };
      const element = runtime.create('avatar', { extensions });

      expect(configuredExtensions(element)).toEqual([
        [runtime.EXTENSIONS.ImageBitmapTransform, transform],
        [FileSizeValidator, size],
      ]);
      expect(element.extensions[0][1], 'Options are passed as given.').toBe(transform);
    });

    test.each(['Unknown', 'toString', 'DataURLStore'])('rejects the unsupported extension %s', async (name) => {
      const { defineFilePond, runtime } = await load();

      expect(() => runtime.create('avatar', { extensions: { [name]: {} } })).toThrow(
        new Error(`FilePond extension "${name}" is not supported.`),
      );
      expect(defineFilePond, 'Nothing is mounted.').not.toHaveBeenCalled();
      expect(document.getElementById('avatar').localName, 'The input stays.').toBe('input');
    });

    test('adds the cropper after the configured transforms', async () => {
      const { CropperTransform, runtime } = await load();
      const cropper = { aspectRatio: '1:1', aspectRatios: ['1:1'], inputId: null, labels: {}, options: {} };

      const element = runtime.create('avatar', { cropper, extensions: { ImageBitmapTransform: {} } });

      expect(configuredExtensions(element)).toEqual([
        [runtime.EXTENSIONS.ImageBitmapTransform, {}],
        [CropperTransform, { aspectRatio: '1:1', aspectRatios: ['1:1'], labels: {}, options: {} }],
      ]);
    });

    test('adds the PDF preview after the cropper and before the encoded store', async () => {
      const { CropperTransform, PdfPreview, runtime } = await load();
      const pdfPreview = { height: 480, labels: { title: 'Vista previa' } };

      const element = runtime.create('gallery', { cropper: { inputId: null }, encoded: true, pdfPreview });
      const [, preview, [store]] = configuredExtensions(element);

      expect(configuredExtensions(element)[0]).toEqual([CropperTransform, {}]);
      expect(preview, 'The preview extension takes no options.').toBe(PdfPreview);
      expect(store).toBe(DataURLStore);
      expect(
        pdfViewAttributes(element.EntryListView.template),
        'The template shows PDF entries with the configured height and title.',
      ).toMatchObject({ height: '480', title: 'Vista previa' });
    });

    test.each([null, undefined, false])('adds no PDF preview for %s', async (pdfPreview) => {
      const { runtime } = await load();

      const element = runtime.create('avatar', { pdfPreview });

      expect(configuredExtensions(element)).toEqual([]);
      expect(pdfView(element.EntryListView.template)).toBeUndefined();
    });

    test('syncs the crop field in multipart mode', async () => {
      const { CropperTransform, runtime } = await load();

      const element = runtime.create('avatar', { cropper: { inputId: 'avatar-crop' } });
      const { onChange } = element.ownStore;

      expect(configuredExtensions(element), 'The crop field is no extension.').toEqual([[CropperTransform, {}]]);
      expect(element.ValueCallbackStore.onChange, 'FilePond\'s handler is decorated.').not.toBe(onChange);
    });

    test('throws when the crop field does not exist', async () => {
      const { defineFilePond, runtime } = await load();

      expect(() => runtime.create('avatar', { cropper: { inputId: 'missing' } })).toThrow(
        new Error('FilePond crop input "missing" was not found.'),
      );
      expect(defineFilePond, 'Nothing is mounted.').not.toHaveBeenCalled();
    });

    test('configures encoded mode', async () => {
      const { runtime } = await load();

      const element = runtime.create('gallery', { encoded: true });
      const [[store, options]] = element.extensions;

      expect(store, 'The data URL store is added.').toBe(DataURLStore);
      expect(Object.keys(options), 'Only the store decision is set.').toEqual(['shouldStore']);
      expect(options.shouldStore(), 'Every entry is stored.').toBe(true);
      expect(element.ValueCallbackStore, 'Values use the encoded shape and post through hidden inputs.').toEqual({
        entryToValue: runtime.toEncodedValue,
        onChange: expect.any(Function),
      });
      expect(runtime.STORE_NODES, 'Both store nodes are listed.').toEqual(['entry-store-state', 'file-store-spring']);
      expect(element.extensions.at(-1), 'The disabled state reaches the hidden inputs.').toEqual([
        runtime.DisabledStateSync,
        { onChange: expect.any(Function) },
      ]);

      for (const key of runtime.STORE_NODES) {
        expect(nodeExists(element.EntryListView.template, key), `The store node "${key}" is removed.`).toBe(false);
      }
    });

    test('adapts the default extensions that add entries on every element', async () => {
      const { runtime } = await load();

      for (const id of ['avatar', 'gallery']) {
        const adapted = runtime.create(id).extensions.slice(-4);

        expect(adapted.map(({ name }) => name), 'Adapted extensions keep their names.').toEqual(REPLACING);
        expect(adapted.map(({ type }) => type), 'Adapted extensions keep their types.').toEqual([
          'source',
          'view',
          'view',
          'view',
        ]);
      }
    });

    test('adds the paste source after the configured extensions and before the adapted defaults', async () => {
      const { runtime } = await load();
      const size = { maxSize: 1024 };

      const { extensions } = runtime.create('gallery', { extensions: { FileSizeValidator: size } });
      const index = extensions.indexOf(pasteSource(extensions));

      expect(extensions[0], 'Configured extensions come first.').toEqual([FileSizeValidator, size]);
      expect(index, 'The paste source follows them.').toBe(1);
      expect(extensions.slice(index + 1).map(({ name }) => name), 'The adapted defaults come last.').toEqual(REPLACING);
    });

    test('lets the paste source handle a paste only while the element has the focus and is enabled', async () => {
      const { runtime } = await load();
      const avatar = runtime.create('avatar');
      const gallery = runtime.create('gallery');
      const [, { shouldHandlePaste }] = pasteSource(avatar.extensions);

      expect(shouldHandlePaste(), 'Nothing has the focus.').toBe(false);

      gallery.tabIndex = 0;
      gallery.focus();

      expect(shouldHandlePaste(), 'Another element has the focus.').toBe(false);

      avatar.tabIndex = 0;
      avatar.focus();

      expect(shouldHandlePaste(), 'The element has the focus.').toBe(true);

      vi.spyOn(avatar, 'matches').mockImplementation((selector) => selector === ':disabled');

      expect(shouldHandlePaste(), 'The element is disabled.').toBe(false);
    });

    test.each([undefined, null, true, 'false', 0])('keeps paste on for %j', async (paste) => {
      const { runtime } = await load();

      expect(pasteSource(runtime.create('avatar', { paste }).extensions)).toBeDefined();
    });

    test('installs no paste source when paste is `false`', async () => {
      const { runtime } = await load();

      const { extensions } = runtime.create('avatar', { paste: false });

      expect(pasteSource(extensions)).toBeUndefined();
      expect(extensions.map(({ name }) => name), 'Only the adapted defaults are installed.').toEqual(REPLACING);
    });

    test('accepts only a boolean `true` for encoded mode', async () => {
      const { runtime } = await load();

      const element = runtime.create('gallery', { encoded: 'true' });

      expect(configuredExtensions(element)).toEqual([]);
      expect(element.ValueCallbackStore).toBe(element.ownStore);
    });

    test.each([
      ['https://cdn.example/assets/workers', 'https://cdn.example/assets/workers'],
      ['https://cdn.example/assets/workers/', 'https://cdn.example/assets/workers'],
      ['/assets/workers//', '/assets/workers'],
    ])('sets the workers URL %s', async (workersUrl, expected) => {
      const { runtime } = await load();

      expect(runtime.create('avatar', { workersUrl }).workersURL).toBe(expected);
    });

    test.each([
      [true, true],
      ['true', false],
      [false, false],
    ])('sets the attribution flag from %j', async (noAttribution, expected) => {
      const { runtime } = await load();

      expect(runtime.create('avatar', { noAttribution }).noAttribution).toBe(expected);
    });

    test('keeps the locale readable', async () => {
      const { runtime } = await load();
      const locale = { descriptionBrowseDrop: 'Suelta' };
      const other = { descriptionBrowseDrop: 'Drop' };

      const element = runtime.create('avatar', { locale });

      expect(element.locale, 'The getter returns the stored locale.').toBe(locale);
      expect(element.localeCalls, 'FilePond receives the locale.').toEqual([[element, locale]]);

      element.locale = other;

      expect(element.locale, 'Later writes are stored.').toBe(other);
      expect(element.localeCalls, 'Later writes reach FilePond.').toEqual([
        [element, locale],
        [element, other],
      ]);
    });

    test('seeds the configured entries', async () => {
      const { runtime } = await load();
      const poster = 'https://example.test/uploads/a.jpg';

      const element = runtime.create('gallery', {
        entries: [
          { name: 'a.jpg', size: 3, type: 'image/jpeg', poster, value: 'a.jpg' },
          { name: 'b.pdf', size: 4, type: 'application/pdf', value: 'b.pdf' },
        ],
      });

      expect(element.entries).toEqual([
        {
          extensionState: { EntryListView: { poster } },
          name: 'a.jpg',
          size: 3,
          state: { value: 'a.jpg' },
          type: 'image/jpeg',
        },
        { name: 'b.pdf', size: 4, state: { value: 'b.pdf' }, type: 'application/pdf' },
      ]);
    });

    test('keeps an http or https PDF URL of a seeded entry for the PDF view', async () => {
      const { runtime } = await load();
      const poster = 'https://example.test/thumbnails/c.png';

      const element = runtime.create('gallery', {
        entries: [
          { name: 'a.pdf', type: 'application/pdf', pdf: 'https://example.test/a.pdf', value: 'a.pdf' },
          { name: 'b.pdf', type: 'application/pdf', pdf: 'javascript:alert(1)', value: 'b.pdf' },
          { name: 'c.pdf', type: 'application/pdf', poster, pdf: 'http://example.test/c.pdf', value: 'c.pdf' },
        ],
        pdfPreview: {},
      });

      expect(element.entries).toEqual([
        {
          extensionState: { PdfPreview: { src: 'https://example.test/a.pdf' } },
          name: 'a.pdf',
          state: { value: 'a.pdf' },
          type: 'application/pdf',
        },
        { name: 'b.pdf', state: { value: 'b.pdf' }, type: 'application/pdf' },
        {
          extensionState: { EntryListView: { poster }, PdfPreview: { src: 'http://example.test/c.pdf' } },
          name: 'c.pdf',
          state: { value: 'c.pdf' },
          type: 'application/pdf',
        },
      ]);
    });

    test('wraps a bare file input in place', async () => {
      const { runtime } = await load();

      document.body.innerHTML = '<p>before</p><input type="file" id="bare" name="bare"><p>after</p>';

      const element = runtime.create('bare');

      expect(Array.from(document.body.children, (child) => child.localName)).toEqual(['p', 'file-pond', 'p']);
      expect(element.className, 'The wrapper gets the widget class.').toBe('filepond');
      expect(element.getAttribute('name'), 'The input is mounted.').toBe('bare');
      expect(element.querySelector('input')).toBeNull();
    });

    test('wraps a bare file input after the element is defined', async () => {
      const { runtime } = await load();

      runtime.create('avatar');
      document.querySelector('form').insertAdjacentHTML('beforeend', '<input type="file" id="late" name="late">');

      const element = runtime.create('late');

      expect(element.getAttribute('name')).toBe('late');
      expect(element.querySelector('input'), 'The input is mounted on connection.').toBeNull();
    });

    test('throws when the input does not exist', async () => {
      const { defineFilePond, runtime } = await load();

      expect(() => runtime.create('missing')).toThrow(new Error('FilePond input "missing" was not found.'));
      expect(defineFilePond).not.toHaveBeenCalled();
    });

    test.each([
      ['<div id="target"></div>'],
      ['<input type="text" id="target">'],
    ])('throws when the element is not a file input: %s', async (markup) => {
      const { runtime } = await load();

      document.body.innerHTML = markup;

      expect(() => runtime.create('target')).toThrow(new Error('Element "target" is not a file input.'));
    });

    test('replaces an existing instance', async () => {
      const { runtime } = await load();
      const first = runtime.create('avatar', { noAttribution: true });

      const second = runtime.create('avatar');

      expect(second, 'A new element is created.').not.toBe(first);
      expect(first.isConnected, 'The previous element is removed.').toBe(false);
      expect(second.className, 'The host classes survive.').toBe('filepond avatar');
      expect(second.getAttribute('name'), 'The original input is mounted again.').toBe('User[avatar]');
      expect(second.noAttribution, 'The new configuration applies.').toBe(false);
      expect(runtime.get('avatar')).toBe(second);
    });
  });

  describe('destroy', () => {
    test('restores a clone of the original input', async () => {
      const { runtime } = await load();
      const original = document.getElementById('avatar').outerHTML;
      const element = runtime.create('avatar');

      expect(runtime.destroy('avatar'), 'Destroy reports success.').toBe(true);

      const input = document.getElementById('avatar');

      expect(input.outerHTML, 'The input is restored as rendered.').toBe(original);
      expect(input.parentElement, 'The input takes the place of the element.').toBe(document.querySelector('form'));
      expect(element.isConnected, 'The element is removed.').toBe(false);
      expect(runtime.get('avatar'), 'The instance is forgotten.').toBeNull();
      expect(runtime.destroy('avatar'), 'A second destroy has nothing to do.').toBe(false);
    });

    test('restores the input of an element upgraded before its creation', async () => {
      const { runtime } = await load();

      runtime.create('avatar');
      runtime.create('gallery');
      runtime.destroy('gallery');

      expect(document.getElementById('gallery').outerHTML, 'The snapshot keeps every attribute.').toBe(
        '<input type="file" id="gallery" name="User[gallery][]" data-origin="server" multiple="">',
      );
    });

    test('rebuilds the input of an element connected after the definition', async () => {
      const { runtime } = await load();

      runtime.create('avatar');
      document.body.insertAdjacentHTML(
        'beforeend',
        '<file-pond><input type="file" id="late" name="Late[files][]" accept=".pdf" required disabled multiple>'
          + '</file-pond>',
      );
      runtime.create('late');
      runtime.destroy('late');

      const input = document.getElementById('late');

      expect(input.type).toBe('file');
      expect(
        ['id', 'name', 'accept', 'required', 'disabled'].map((name) => input.getAttribute(name)),
        'The attributes FilePond moved to the host are restored.',
      ).toEqual(['late', 'Late[files][]', '.pdf', '', '']);
      expect(input.multiple, 'The multiple state is restored.').toBe(true);
    });

    test('rebuilds the input of an element that replaced a mounted element with the same id', async () => {
      const { runtime } = await load();
      const form = document.querySelector('form');

      runtime.create('avatar');
      form.innerHTML = '<file-pond class="filepond"><input type="file" id="avatar" name="second[]" accept="text/plain"'
        + ' multiple></file-pond>';

      const element = runtime.create('avatar', {});

      expect(element.getAttribute('name'), 'The new element is mounted.').toBe('second[]');

      runtime.destroy('avatar');

      expect(document.getElementById('avatar').outerHTML, 'The input reflects the new element.').toBe(
        '<input type="file" id="avatar" name="second[]" accept="text/plain" multiple="">',
      );

      const recreated = runtime.create('avatar', {});

      expect(
        ['name', 'accept'].map((name) => recreated.getAttribute(name)).concat(recreated.multiple),
        'A later create() mounts the same input.',
      ).toEqual(['second[]', 'text/plain', true]);
    });

    test('rebuilds a single input without optional attributes', async () => {
      const { runtime } = await load();

      runtime.create('avatar');
      document.body.insertAdjacentHTML('beforeend', '<file-pond><input type="file" id="late" name="late"></file-pond>');
      runtime.create('late');
      runtime.destroy('late');

      expect(document.getElementById('late').outerHTML).toBe('<input type="file" id="late" name="late">');
    });

    test('restores a bare input that was wrapped', async () => {
      const { runtime } = await load();

      document.body.innerHTML = '<input type="file" id="bare" name="bare" class="native">';
      runtime.create('bare');
      runtime.destroy('bare');

      expect(document.body.innerHTML).toBe('<input type="file" id="bare" name="bare" class="native">');
    });

    test('tolerates an element already removed from the page', async () => {
      const { runtime } = await load();

      runtime.create('avatar').remove();

      expect(runtime.destroy('avatar')).toBe(true);
      expect(runtime.get('avatar')).toBeNull();
    });

    test('returns `false` and `null` for an unknown id', async () => {
      const { runtime } = await load();

      expect(runtime.destroy('avatar')).toBe(false);
      expect(runtime.get('avatar')).toBeNull();
    });
  });

  describe('host attributes', () => {
    const HOST = '<form id="owner"></form>'
      + '<file-pond class="filepond cover" form="owner" data-role="cover" aria-label="Cover" style="color: red;"'
      + ' title="Cover image"><input type="file" id="cover" name="Post[cover]"></file-pond>';
    const CARRIED = [
      ['class', 'filepond cover'],
      ['form', 'owner'],
      ['data-role', 'cover'],
      ['aria-label', 'Cover'],
      ['style', 'color: red;'],
      ['title', 'Cover image'],
    ];

    function attributes(element, names) {
      return names.map((name) => [name, element.getAttribute(name)]);
    }

    test('carries the host attributes over destroy and create', async () => {
      const { runtime } = await load();

      document.body.innerHTML = HOST;
      runtime.create('cover');
      runtime.destroy('cover');

      expect(document.getElementById('cover').outerHTML, 'The input is restored without them.').toBe(
        '<input type="file" id="cover" name="Post[cover]">',
      );

      const element = runtime.create('cover');

      expect(element.connectedAttributes, 'The new host starts with the attributes of the previous one.').toEqual(
        CARRIED.map(([name]) => name),
      );
      expect(attributes(element, CARRIED.map(([name]) => name))).toEqual(CARRIED);
      expect(element.form, 'The `form` attribute keeps the form association.').toBe(document.getElementById('owner'));
    });

    test('carries the host attributes when an instance is replaced', async () => {
      const { runtime } = await load();

      document.body.innerHTML = HOST;

      const first = runtime.create('cover');

      first.setAttribute('data-state', 'changed');

      const second = runtime.create('cover');

      expect(second).not.toBe(first);
      expect(attributes(second, [...CARRIED.map(([name]) => name), 'data-state'])).toEqual([
        ...CARRIED,
        ['data-state', 'changed'],
      ]);
      expect(second.form).toBe(document.getElementById('owner'));
    });

    test('does not carry the attributes FilePond manages', async () => {
      const { runtime } = await load();

      document.body.innerHTML = HOST;

      const first = runtime.create('cover', { noAttribution: true });

      first.setAttribute('aria-description', 'No file selected');
      first.setAttribute('dragging', '');
      first.setAttribute('noattribution', '');

      const second = runtime.create('cover');

      expect(second.connectedAttributes).toEqual(CARRIED.map(([name]) => name));
      expect(['aria-description', 'dragging', 'noattribution'].filter((name) => second.hasAttribute(name))).toEqual([]);
      expect(second.noAttribution, 'The new configuration applies.').toBe(false);
    });

    test('leaves the attributes FilePond copies from the input to the input', async () => {
      const { runtime } = await load();

      document.body.innerHTML = '<file-pond class="filepond"><input type="file" id="docs" name="Post[docs]"'
        + ' accept=".pdf" required disabled webkitdirectory></file-pond>';

      const first = runtime.create('docs');

      first.setAttribute('webkitdirectory', '');
      first.setAttribute('name', 'changed');

      const second = runtime.create('docs');

      expect(second.connectedAttributes, 'The input supplies them.').toEqual(['class']);
      expect(attributes(second, ['id', 'name', 'accept', 'required', 'disabled'])).toEqual([
        ['id', 'docs'],
        ['name', 'Post[docs]'],
        ['accept', '.pdf'],
        ['required', ''],
        ['disabled', ''],
      ]);
    });

    test('carries the input attributes the input does not have', async () => {
      const { runtime } = await load();

      document.body.innerHTML = '<file-pond class="filepond" accept=".pdf" required disabled webkitdirectory>'
        + '<input type="file" id="docs" name="Post[docs]"></file-pond>';

      runtime.create('docs');

      const element = runtime.create('docs');

      expect(element.connectedAttributes).toEqual(['class', 'accept', 'required', 'disabled', 'webkitdirectory']);
    });

    test('carries the attributes set on the element of a bare input', async () => {
      const { runtime } = await load();

      document.body.innerHTML = '<form id="owner"></form><input type="file" id="bare" name="bare">';
      runtime.create('bare').setAttribute('form', 'owner');

      const element = runtime.create('bare');

      expect(element.connectedAttributes).toEqual(['class', 'form']);
      expect(element.className).toBe('filepond');
      expect(element.form).toBe(document.getElementById('owner'));
    });
  });

  describe('form reset', () => {
    const seeded = [
      { name: 'a.jpg', size: 3, type: 'image/jpeg', poster: 'https://example.test/a.jpg', value: 'a.jpg' },
      { name: 'b.pdf', size: 4, type: 'application/pdf', value: 'b.pdf' },
    ];

    function reset(form) {
      const event = new Event('reset', { cancelable: true });

      form.dispatchEvent(event);

      return event;
    }

    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    test('restores fresh seeded entries after the reset ran', async () => {
      const { runtime } = await load();
      const element = runtime.create('gallery', { entries: seeded });
      const initial = element.entries;

      reset(document.querySelector('form'));
      element.entries = [];

      expect(element.entries, 'FilePond resets the list first.').toEqual([]);

      vi.runAllTimers();

      expect(element.entries, 'The seeded entries are listed again.').toEqual(seeded.map(runtime.toEntry));
      expect(element.entries[0], 'Each reset gets new entry objects.').not.toBe(initial[0]);
    });

    test('restores the entries of the form named by the `form` attribute', async () => {
      const { runtime } = await load();

      document.body.innerHTML = '<form id="owner"></form>'
        + '<file-pond form="owner"><input type="file" id="cover" name="cover"></file-pond>';

      const element = runtime.create('cover', { entries: seeded });

      element.entries = [];
      reset(document.getElementById('owner'));
      vi.runAllTimers();

      expect(element.entries).toEqual(seeded.map(runtime.toEntry));
    });

    test('restores the entries of the form named by a carried `form` attribute', async () => {
      const { runtime } = await load();

      document.body.innerHTML = '<form id="owner"></form>'
        + '<file-pond form="owner"><input type="file" id="cover" name="cover"></file-pond>';

      const first = runtime.create('cover', { entries: seeded });

      runtime.destroy('cover');

      const second = runtime.create('cover', { entries: seeded });

      first.entries = [];
      second.entries = [];
      reset(document.getElementById('owner'));
      vi.runAllTimers();

      expect(first.entries, 'The destroyed element is left alone.').toEqual([]);
      expect(second.entries).toEqual(seeded.map(runtime.toEntry));
    });

    test('keeps the list when the reset is cancelled', async () => {
      const { runtime } = await load();
      const form = document.querySelector('form');
      const element = runtime.create('gallery', { entries: seeded });
      const current = [{ name: 'new.png' }];

      form.addEventListener('reset', (event) => event.preventDefault());
      element.entries = current;
      reset(form);
      vi.runAllTimers();

      expect(element.entries).toBe(current);
    });

    test.each([
      ['no seeded entry', []],
      ['missing entries', null],
    ])('keeps the FilePond reset with %s', async (_label, entries) => {
      const { runtime } = await load();
      const element = runtime.create('gallery', { entries });

      element.entries = [];
      reset(document.querySelector('form'));

      expect(vi.getTimerCount(), 'No restore is scheduled.').toBe(0);
    });

    test('ignores an element without a form', async () => {
      const { runtime } = await load();

      document.body.innerHTML = '<file-pond><input type="file" id="loose" name="loose"></file-pond>';

      const element = runtime.create('loose', { entries: seeded });

      expect(element.form).toBeUndefined();
      expect(element.entries).toEqual(seeded.map(runtime.toEntry));
    });

    test('removes the listener on destroy', async () => {
      const { runtime } = await load();
      const form = document.querySelector('form');

      runtime.create('gallery', { entries: seeded });
      runtime.destroy('gallery');
      reset(form);

      expect(vi.getTimerCount()).toBe(0);
    });

    test('cancels a pending restore on destroy', async () => {
      const { runtime } = await load();
      const element = runtime.create('gallery', { entries: seeded });

      reset(document.querySelector('form'));
      element.entries = [];
      runtime.destroy('gallery');
      vi.runAllTimers();

      expect(element.entries).toEqual([]);
    });

    test('replaces the listener of a replaced instance', async () => {
      const { runtime } = await load();
      const first = runtime.create('gallery', { entries: seeded });
      const second = runtime.create('gallery', { entries: [seeded[1]] });

      first.entries = [];
      second.entries = [];
      reset(document.querySelector('form'));

      expect(vi.getTimerCount(), 'One restore is scheduled.').toBe(1);

      vi.runAllTimers();

      expect(first.entries, 'The replaced element is left alone.').toEqual([]);
      expect(second.entries, 'The new configuration applies.').toEqual([runtime.toEntry(seeded[1])]);
    });
  });

  describe('crop field', () => {
    const CROP = { rect: { x: 1, y: 2, width: 3, height: 4 }, aspectRatio: 1 };

    function images() {
      return ['a.png', 'b.png', 'c.png'].map((name, index) => new File(['x'.repeat(index + 1)], name, { type: 'image/png' }));
    }

    function entry(file, state = {}) {
      return { name: file.name, file, state };
    }

    function field() {
      const { value } = document.getElementById('avatar-crop');

      return value === '' ? '' : JSON.parse(value);
    }

    function item(file, crop = null) {
      return { name: file.name, size: file.size, crop };
    }

    async function createGallery() {
      const { runtime } = await load();
      const element = runtime.create('gallery', { cropper: { inputId: 'avatar-crop' } });

      return { element, own: element.ownStore.onChange, runtime };
    }

    test('passes the posted list to FilePond\'s handler and returns its result', async () => {
      const { element, own } = await createGallery();
      const [a, b] = images();
      const list = [a, 'uploads/kept.png', b];

      own.mockReturnValue('posted');

      expect(element.ValueCallbackStore.onChange(list, 'extra'), 'The result is returned.').toBe('posted');
      expect(own, 'FilePond\'s handler runs once.').toHaveBeenCalledExactlyOnceWith(list, 'extra');
      expect(own.mock.calls[0][0], 'The list is passed itself.').toBe(list);
      expect(list, 'The list is not changed.').toEqual([a, 'uploads/kept.png', b]);
    });

    test('lets an exception of FilePond\'s handler through', async () => {
      const { element, own } = await createGallery();

      own.mockImplementation(() => {
        throw new Error('setFormValue failed');
      });

      expect(() => element.ValueCallbackStore.onChange([])).toThrow(new Error('setFormValue failed'));
    });

    test('lists the posted files with the crops of their entries', async () => {
      const { element } = await createGallery();
      const [a, b] = images();

      element.publish('updateEntries', [entry(a, { crop: CROP }), entry(b)]);

      expect(field(), 'Nothing is posted yet.').toBe('');

      element.ValueCallbackStore.onChange([a, 'uploads/kept.png', b]);

      expect(field(), 'Kept values are not listed.').toEqual([item(a, CROP), item(b)]);
    });

    test('keeps the posted order until FilePond posts the new one', async () => {
      const { element } = await createGallery();
      const [a, b, c] = images();

      element.publish('updateEntries', [entry(a), entry(b, { crop: CROP }), entry(c)]);
      element.ValueCallbackStore.onChange([a, b, c]);
      element.publish('updateEntries', [entry(c), entry(b, { crop: CROP }), entry(a)]);

      expect(field(), 'The field follows what is posted.').toEqual([item(a), item(b, CROP), item(c)]);

      element.ValueCallbackStore.onChange([c, b, a]);

      expect(field()).toEqual([item(c), item(b, CROP), item(a)]);
    });

    test('rewrites the field at once when a crop changes', async () => {
      const { element } = await createGallery();
      const [a, b] = images();

      element.publish('updateEntries', [entry(a), entry(b)]);
      element.ValueCallbackStore.onChange([a, b]);

      expect(field(), 'Nothing is cropped.').toBe('');

      element.publish('updateEntries', [entry(a), entry(b, { crop: CROP })]);

      expect(field(), 'The crop applies without a new posted list.').toEqual([item(a), item(b, CROP)]);

      element.publish('updateEntries', [entry(a), entry(b, { crop: null })]);

      expect(field(), 'A reset crop empties the field.').toBe('');
    });

    test('keeps the crop of a removed file that is still posted', async () => {
      const { element } = await createGallery();
      const [a, b] = images();

      element.publish('updateEntries', [entry(a, { crop: CROP }), entry(b)]);
      element.ValueCallbackStore.onChange([a, b]);
      element.publish('updateEntries', [entry(b)]);

      expect(field()).toEqual([item(a, CROP), item(b)]);
    });

    test('ignores entries without a file', async () => {
      const { element } = await createGallery();
      const [a] = images();

      element.publish('updateEntries', [{ name: 'kept.png', state: { value: 'uploads/kept.png' } }, entry(a, { crop: CROP })]);
      element.ValueCallbackStore.onChange(['uploads/kept.png', a]);

      expect(field()).toEqual([item(a, CROP)]);
    });

    test('decorates FilePond\'s new handler on connection, starting from the current entries', async () => {
      const { element, own } = await createGallery();
      const [a, b, c] = images();
      const restored = vi.fn();

      element.currentEntries = [
        entry(a, { crop: CROP }),
        { name: 'kept.png', file: b, state: { crop: CROP, value: 'uploads/kept.png' } },
        { name: 'seeded.png', state: { value: 'uploads/seeded.png' } },
        entry(c),
      ];
      element.ValueCallbackStore = { onChange: restored };
      element.dispatchEvent(new CustomEvent('connected'));

      expect(field(), 'The files of the entries that post them are listed at once.').toEqual([item(a, CROP), item(c)]);

      element.ValueCallbackStore.onChange([c]);

      expect(restored, 'The new handler is decorated.').toHaveBeenCalledExactlyOnceWith([c]);
      expect(own, 'The previous handler is left.').not.toHaveBeenCalled();
      expect(field()).toEqual('');
    });

    test('never decorates a decorated handler', async () => {
      const { element, own } = await createGallery();
      const [a] = images();
      const writes = [];

      Object.defineProperty(document.getElementById('avatar-crop'), 'value', {
        configurable: true,
        get: () => writes.at(-1) ?? '',
        set: (value) => writes.push(value),
      });
      element.dispatchEvent(new CustomEvent('connected'));
      element.dispatchEvent(new CustomEvent('connected'));
      writes.length = 0;
      element.ValueCallbackStore.onChange([a]);

      expect(own, 'FilePond\'s handler runs once.').toHaveBeenCalledOnce();
      expect(writes, 'One decoration writes the field once.').toEqual(['']);
    });

    test('stops writing on destroy and leaves FilePond\'s handler to post', async () => {
      const { element, own, runtime } = await createGallery();
      const [a] = images();
      const decorated = element.ValueCallbackStore.onChange;
      const restored = vi.fn();

      element.publish('updateEntries', [entry(a, { crop: CROP })]);
      runtime.destroy('gallery');
      element.publish('updateEntries', [entry(a, { crop: { ...CROP, aspectRatio: 2 } })]);
      decorated([a]);

      expect(own, 'Posting goes on.').toHaveBeenCalledExactlyOnceWith([a]);
      expect(field(), 'The field is no longer written.').toBe('');

      element.ValueCallbackStore = { onChange: restored };
      element.dispatchEvent(new CustomEvent('connected'));

      expect(element.ValueCallbackStore.onChange, 'A connection no longer decorates.').toBe(restored);
    });

    test.each([
      ['without a store', () => undefined],
      ['without a handler', () => ({})],
      ['with a handler that is not a function', () => ({ onChange: 'post' })],
    ])('throws when FilePond exposes a store %s', async (_label, store) => {
      const { runtime } = await load();

      pond.store = store;

      expect(() => runtime.create('gallery', { cropper: { inputId: 'avatar-crop' } })).toThrow(
        new Error('FilePond exposes no ValueCallbackStore.onChange handler, so the crop field cannot follow the posted files.'),
      );
    });

    test('leaves encoded mode alone', async () => {
      const { runtime } = await load();
      const [a] = images();

      const element = runtime.create('gallery', { cropper: { inputId: 'avatar-crop' }, encoded: true });

      element.publish('updateEntries', [entry(a, { crop: CROP })]);
      element.ValueCallbackStore.onChange([a]);

      expect(element.ValueCallbackStore.entryToValue, 'The encoded store is not decorated.').toBe(runtime.toEncodedValue);
      expect(field(), 'The crop travels in the payload.').toBe('');
    });

    test('decorates nothing without a crop field', async () => {
      const { runtime } = await load();

      const element = runtime.create('gallery', { cropper: { inputId: null } });

      expect(element.ValueCallbackStore).toBe(element.ownStore);
    });

    test.each([
      ['no cropper', {}],
      ['a missing id', { cropper: {} }],
      ['an empty id', { cropper: { inputId: '' } }],
    ])('finds no crop field with %s', async (_label, config) => {
      const { runtime } = await load();

      expect(runtime.findCropField(config)).toBeNull();
    });

    test('finds the crop field by id', async () => {
      const { runtime } = await load();

      expect(runtime.findCropField({ cropper: { inputId: 'avatar-crop' } })).toBe(document.getElementById('avatar-crop'));
    });
  });

  describe('toEncodedValue', () => {
    const file = new File(['a'], 'a.png', { type: 'image/png' });

    test('maps a data URL to the encoded shape', async () => {
      const { runtime } = await load();
      const entry = { name: 'a.txt', type: 'text/plain', file, state: { value: 'data:text/plain;base64,aGVsbG8=' } };

      expect(runtime.toEncodedValue(entry)).toEqual({
        name: 'a.txt',
        type: 'text/plain',
        data: 'aGVsbG8=',
        metadata: {},
      });
    });

    test('adds the crop to the metadata', async () => {
      const { runtime } = await load();
      const crop = { rect: { x: 1, y: 2, width: 3, height: 4 }, aspectRatio: 1 };
      const entry = { name: 'a.png', type: 'image/png', file, state: { crop, value: 'data:image/png;base64,iVBO' } };

      expect(runtime.toEncodedValue(entry)).toEqual({
        name: 'a.png',
        type: 'image/png',
        data: 'iVBO',
        metadata: { crop },
      });
    });

    test.each([
      ['a stored value', 'uploads/a.png'],
      ['a pending store', null],
      ['a missing value', undefined],
    ])('posts %s of a file entry unchanged', async (_label, value) => {
      const { runtime } = await load();

      expect(runtime.toEncodedValue({ name: 'a.png', type: 'image/png', file, state: { value } })).toBe(value);
    });

    test.each([
      ['a stored value', 'uploads/a.png'],
      ['an identifier that starts with `data:`', 'data:account-10'],
      ['a data URL', 'data:text/plain;base64,aGVsbG8='],
    ])('posts %s of a seeded entry unchanged', async (_label, value) => {
      const { runtime } = await load();

      expect(runtime.toEncodedValue({ name: 'keep', size: 0, type: 'text/plain', state: { value } })).toBe(value);
    });
  });

  describe('encoded values', () => {
    const payload = { name: 'a.png', type: 'image/png', data: 'YQ==', metadata: {} };

    function mirrors(name = 'User[gallery][]') {
      return [...document.querySelectorAll(`input[type="hidden"][name="${name}"]`)];
    }

    function mutations() {
      return new Promise((resolve) => setTimeout(resolve));
    }

    test.each([
      ['an object as JSON', payload, JSON.stringify(payload)],
      ['a string unchanged', 'uploads/kept.png', 'uploads/kept.png'],
      ['a number as text', 42, '42'],
      ['an array as text', ['a', 'b'], 'a,b'],
    ])('posts %s', async (_label, value, expected) => {
      const { runtime } = await load();

      expect(runtime.toFormValue(value)).toBe(expected);
    });

    test('posts each value once through hidden inputs after the element, in list order', async () => {
      const { runtime } = await load();
      const element = runtime.create('gallery', { encoded: true });
      const changes = [];

      element.addEventListener('change', (event) => changes.push(event));
      element.ValueCallbackStore.onChange([payload, 'uploads/kept.png']);

      const inputs = mirrors();

      expect(inputs.map((input) => [input.type, input.value]), 'One hidden input per value.').toEqual([
        ['hidden', JSON.stringify(payload)],
        ['hidden', 'uploads/kept.png'],
      ]);
      expect(element.nextElementSibling, 'The inputs follow the element.').toBe(inputs[0]);
      expect(inputs[1].nextElementSibling, 'They come before the next field.').toBe(
        document.getElementById('avatar-crop'),
      );
      expect(inputs.every((input) => !input.disabled && !input.hasAttribute('form'))).toBe(true);
      expect(element.validityChecks, 'The validity is checked.').toBe(1);
      expect(changes.map(({ type, bubbles }) => [type, bubbles]), 'A `change` event is dispatched.').toEqual([
        ['change', false],
      ]);
    });

    test('reuses the inputs and removes the ones left over', async () => {
      const { runtime } = await load();
      const element = runtime.create('gallery', { encoded: true });

      element.ValueCallbackStore.onChange(['a', 'b', 'c']);

      const [first] = mirrors();

      element.ValueCallbackStore.onChange(['d']);

      expect(mirrors(), 'The first input is kept.').toEqual([first]);
      expect(first.value).toBe('d');

      element.ValueCallbackStore.onChange([]);

      expect(mirrors(), 'An empty list posts nothing.').toEqual([]);
      expect(document.querySelectorAll('input[type="hidden"]')).toHaveLength(1);
    });

    test('posts under `filepond` when the element has no name', async () => {
      const { runtime } = await load();

      document.body.innerHTML = '<form><file-pond><input type="file" id="loose"></file-pond></form>';

      runtime.create('loose', { encoded: true }).ValueCallbackStore.onChange(['a']);

      expect(mirrors('filepond').map((input) => input.value)).toEqual(['a']);
    });

    test('follows the name, the `form` attribute and the disabled state of the element', async () => {
      const { runtime } = await load();
      const element = runtime.create('gallery', { encoded: true });

      element.setAttribute('form', 'owner');
      element.setAttribute('disabled', '');
      await mutations();

      expect(mirrors(), 'No value, no input.').toEqual([]);

      element.ValueCallbackStore.onChange(['a']);

      const [input] = mirrors();

      expect([input.getAttribute('form'), input.disabled]).toEqual(['owner', true]);

      await mutations();
      element.setAttribute('name', 'User[photos][]');
      await mutations();

      expect(input.name, 'A new name applies.').toBe('User[photos][]');

      element.removeAttribute('form');
      await mutations();

      expect(input.hasAttribute('form'), 'A removed `form` attribute is removed.').toBe(false);

      element.removeAttribute('disabled');
      await mutations();

      expect(input.disabled, 'An enabled element posts its values.').toBe(false);
    });

    test('applies the disabled state FilePond reports before control returns', async () => {
      const { runtime } = await load();
      const element = runtime.create('gallery', { encoded: true });
      const [, { onChange }] = element.extensions.at(-1);

      element.ValueCallbackStore.onChange(['a']);

      const [input] = mirrors();

      onChange(true);

      expect(input.disabled, 'The reported state applies without waiting.').toBe(true);

      element.ValueCallbackStore.onChange(['a', 'b']);

      expect(mirrors().map((mirror) => mirror.disabled), 'New inputs take the reported state.').toEqual([true, true]);

      onChange(false);

      expect(input.disabled, 'An enabled state posts the values again.').toBe(false);
    });

    test('keeps the inputs of a disabled element disabled while the reported state is enabled', async () => {
      const { runtime } = await load();
      const element = runtime.create('gallery', { encoded: true });
      const [, { onChange }] = element.extensions.at(-1);

      element.setAttribute('disabled', '');
      onChange(false);
      element.ValueCallbackStore.onChange(['a']);

      expect(mirrors()[0].disabled).toBe(true);
    });

    test('ignores a disabled state reported after destroy', async () => {
      const { runtime } = await load();
      const element = runtime.create('gallery', { encoded: true });
      const [, { onChange }] = element.extensions.at(-1);

      element.ValueCallbackStore.onChange(['a']);

      const [input] = mirrors();
      const target = document.createElement('div');

      runtime.destroy('gallery');
      document.body.append(target);
      target.append(element);
      onChange(true);

      expect(input.isConnected, 'No input comes back.').toBe(false);
      expect(input.disabled, 'The input is left as it was.').toBe(false);
    });

    test('removes the inputs with the element and places them after it when it is connected again', async () => {
      const { runtime } = await load();
      const element = runtime.create('gallery', { encoded: true });
      const store = element.ValueCallbackStore;
      const target = document.createElement('div');

      const list = ['a', 'b'];

      store.onChange(list);

      const inputs = mirrors();

      element.dispatchEvent(new CustomEvent('disconnected'));
      list.length = 0;

      expect(mirrors(), 'The inputs leave the page.').toEqual([]);

      document.body.append(target);
      target.append(element);
      element.ValueCallbackStore = { onChange: () => {} };
      element.dispatchEvent(new CustomEvent('connected'));

      expect(element.ValueCallbackStore, 'The value handler is set again.').toEqual(store);
      expect(mirrors(), 'The same inputs are placed again.').toEqual(inputs);
      expect([...target.children]).toEqual([element, ...inputs]);
      expect(inputs.map((input) => input.value), 'The values outlive the array FilePond empties.').toEqual(['a', 'b']);
    });

    test('keeps the inputs next to an element outside the page', async () => {
      const { runtime } = await load();
      const element = runtime.create('gallery', { encoded: true });
      const parent = document.createElement('div');

      parent.append(element);
      element.ValueCallbackStore.onChange(['a']);

      expect([...parent.children].map((child) => child.localName), 'The input stays with the element.').toEqual([
        'file-pond',
        'input',
      ]);

      element.remove();

      expect(() => element.ValueCallbackStore.onChange(['b']), 'An element without a parent is accepted.').not.toThrow();
    });

    test('removes the inputs and the listeners on destroy', async () => {
      const { runtime } = await load();
      const element = runtime.create('gallery', { encoded: true });

      element.ValueCallbackStore.onChange(['a']);

      const [input] = mirrors();

      runtime.destroy('gallery');

      expect(input.isConnected, 'The inputs are removed.').toBe(false);

      const replaced = { onChange: () => {} };

      element.ValueCallbackStore = replaced;
      element.dispatchEvent(new CustomEvent('connected'));
      element.setAttribute('name', 'User[other][]');
      await mutations();

      expect(element.ValueCallbackStore, 'A connection no longer sets the handler.').toBe(replaced);
      expect(input.isConnected, 'No input comes back.').toBe(false);
      expect(input.name, 'The attributes are no longer observed.').toBe('User[gallery][]');
    });

    test('removes the inputs of a replaced instance', async () => {
      const { runtime } = await load();

      runtime.create('gallery', { encoded: true }).ValueCallbackStore.onChange(['a']);
      runtime.create('gallery', { encoded: true });

      expect(mirrors()).toEqual([]);
    });

    test('renders no input in multipart mode', async () => {
      const { runtime } = await load();
      const element = runtime.create('gallery');

      element.setAttribute('name', 'User[other][]');
      await mutations();

      expect(element.ValueCallbackStore).toBe(element.ownStore);
      expect(document.querySelectorAll('input[type="hidden"]')).toHaveLength(1);
    });
  });

  describe('files', () => {
    class FakeDataTransfer {
      added = [];

      items = { add: (file) => this.added.push(file) };

      get files() {
        return { list: this.added };
      }
    }

    beforeEach(() => {
      globalThis.DataTransfer = FakeDataTransfer;
    });

    afterEach(() => {
      delete globalThis.DataTransfer;
    });

    test('lists the files of the entries in order', async () => {
      const { runtime } = await load();
      const first = new File(['a'], 'a.png', { type: 'image/png' });
      const second = new File(['b'], 'b.pdf', { type: 'application/pdf' });

      const files = runtime.toFileList([
        { name: 'a.png', file: first },
        { name: 'kept.png', state: { value: 'kept.png' } },
        { name: 'blob', file: new Blob(['c']) },
        { name: 'b.pdf', file: second },
      ]);

      expect(files).toEqual({ list: [first, second] });
    });

    test('exposes the current files on the element', async () => {
      const { runtime } = await load();
      const file = new File(['a'], 'a.png', { type: 'image/png' });

      const element = runtime.create('avatar');

      element.currentEntries = [];

      expect(element.files, 'An empty list has no files.').toEqual({ list: [] });

      element.currentEntries = [{ name: 'a.png', file }];

      expect(element.files, 'The list follows the current entries.').toEqual({ list: [file] });
    });
  });

  describe('createTemplate', () => {
    test('adds the image view with the edit button only', async () => {
      const { runtime } = await load();
      const serialized = JSON.stringify(runtime.createTemplate(false));

      expect(serialized).toContain('"button-media-edit"');
      expect(serialized).not.toContain('button-media-reset');
    });

    test('adds the PDF view only with PDF preview options', async () => {
      const { runtime } = await load();

      expect(pdfView(runtime.createTemplate(false)), 'No view by default.').toBeUndefined();
      expect(pdfView(runtime.createTemplate(true, null)), 'No view for `null`.').toBeUndefined();
      expect(pdfViewAttributes(runtime.createTemplate(true, { height: 200 }))).toMatchObject({
        height: '200',
        title: 'PDF preview',
      });
    });

    test('creates a new template for each element', async () => {
      const { runtime } = await load();

      runtime.createTemplate(true);

      const template = runtime.createTemplate(false);

      expect(nodeExists(template, 'entry-store-state')).toBe(true);
      expect(nodeExists(template, 'file-store-spring')).toBe(true);
    });
  });
});
