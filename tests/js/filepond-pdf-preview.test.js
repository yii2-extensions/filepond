import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { createExtensionManager, createFilePondEntryTree, createFilePondExtensionSet } from 'filepond';
import { createFilePondEntryList, withNodeTree } from 'filepond/templates';

/**
 * Unit tests for the PDF preview (`src/asset/pdf/filepond-pdf-preview.js`): the helpers, the entry view added to the
 * FilePond template and the `PdfPreview` extension, run against the real FilePond entry tree and extension manager.
 *
 * jsdom implements neither `navigator.pdfViewerEnabled`, object URLs nor `DataTransfer`, which FilePond's entry tree
 * tests for, so each test defines the viewer flag on the navigator, a bare `DataTransfer` class, and spies for
 * `URL.createObjectURL` and `URL.revokeObjectURL` that hand out numbered `blob:` URLs. The module keeps page-wide
 * state, the live object URLs and the refusal of `blob:` frames, so each test imports a fresh copy.
 */
async function load() {
  vi.resetModules();

  return import('../../src/asset/pdf/filepond-pdf-preview.js');
}

function setViewer(value) {
  Object.defineProperty(navigator, 'pdfViewerEnabled', { configurable: true, value });
}

function pdf(name = 'report.pdf', content = '%PDF-1.4') {
  return new File([content], name, { type: 'application/pdf' });
}

function seeded(type = 'application/pdf', src = 'https://example.test/report.pdf') {
  return { name: 'kept.pdf', size: 3, type, state: { value: 'kept.pdf' }, extensionState: { PdfPreview: { src } } };
}

/**
 * Extension managers created by the current test, destroyed after it so no extension of an earlier test keeps listening
 * for policy violations.
 */
const managers = [];

function createPond(extensions, entries = []) {
  const entryTree = createFilePondEntryTree();
  const manager = createExtensionManager({ entryTree });

  managers.push(manager);
  entryTree.entries = entries;
  manager.extensions = extensions;

  return { entryTree, manager };
}

function entryNamed(entryTree, name) {
  return entryTree.entries.find((entry) => entry.name === name);
}

function srcOf(entryTree, name) {
  return entryNamed(entryTree, name).extensionState.PdfPreview?.src;
}

function violation(overrides = {}) {
  return Object.assign(new Event('securitypolicyviolation'), {
    blockedURI: 'blob',
    disposition: 'enforce',
    effectiveDirective: 'frame-src',
    ...overrides,
  });
}

/**
 * Returns the switch node the view appends to the `entry` node of a template, and its `then` node.
 */
function viewNodes(template) {
  const node = withNodeTree(template).find('entry').unwrap().children.at(-1);

  return { node, view: node.if.then };
}

describe('PDF preview', () => {
  let created;

  beforeEach(() => {
    globalThis.DataTransfer ??= class {};
    created = 0;
    setViewer(true);
    URL.createObjectURL = vi.fn(() => `blob:http://localhost/${++created}`);
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    managers.splice(0).forEach((manager) => manager.destroy());
    vi.unstubAllGlobals();
    delete navigator.pdfViewerEnabled;
    delete URL.createObjectURL;
    delete URL.revokeObjectURL;
  });

  describe('constants', () => {
    test('exposes the type, the defaults and the viewer parameters', async () => {
      const preview = await load();

      expect(preview.PDF_TYPE).toBe('application/pdf');
      expect(preview.DEFAULT_HEIGHT).toBe(320);
      expect(preview.DEFAULT_LABELS).toEqual({ title: 'PDF preview' });
      expect(Object.isFrozen(preview.DEFAULT_LABELS), 'Defaults must be read-only.').toBe(true);
      expect(preview.VIEWER_PARAMETERS).toBe('toolbar=0&view=FitH'); // codespell:ignore fith
    });
  });

  describe('isViewerEnabled', () => {
    test.each([
      [true, true],
      [false, false],
      ['true', false],
      [undefined, false],
    ])('reads %s as %s', async (value, expected) => {
      const { isViewerEnabled } = await load();

      setViewer(value);

      expect(isViewerEnabled()).toBe(expected);
    });

    test('reports no viewer without a navigator', async () => {
      const { isViewerEnabled } = await load();

      vi.stubGlobal('navigator', undefined);

      expect(isViewerEnabled()).toBe(false);
    });
  });

  describe('isPdfFile', () => {
    test.each([
      ['a PDF file', pdf(), true],
      ['a file named .pdf of another type', new File(['<p>'], 'page.pdf', { type: 'text/html' }), false],
      ['a file named .pdf without a type', new File(['%PDF'], 'scan.pdf'), false],
      ['a legacy PDF type', new File(['%PDF'], 'a.pdf', { type: 'application/x-pdf' }), false],
      ['a PDF blob that is no file', new Blob(['%PDF'], { type: 'application/pdf' }), false],
      ['no file', undefined, false],
    ])('accepts %s: %s', async (_, file, expected) => {
      const { isPdfFile } = await load();

      expect(isPdfFile(file)).toBe(expected);
    });
  });

  describe('toDocumentUrl', () => {
    beforeEach(() => {
      document.head.innerHTML = '<base href="https://app.example.test/admin/">';
    });

    afterEach(() => {
      document.head.innerHTML = '';
    });

    test.each([
      ['/documents/a.pdf', 'https://app.example.test/documents/a.pdf'],
      ['documents/a.pdf', 'https://app.example.test/admin/documents/a.pdf'],
      ['https://files.example.test/a.pdf?sig=1', 'https://files.example.test/a.pdf?sig=1'],
      ['http://files.example.test/a.pdf', 'http://files.example.test/a.pdf'],
      ['//files.example.test/a.pdf', 'https://files.example.test/a.pdf'],
    ])('resolves %s against the base URL of the page', async (value, expected) => {
      const { toDocumentUrl } = await load();

      expect(toDocumentUrl(value)).toBe(expected);
    });

    test.each([
      ['a script URL', 'javascript:alert(1)'],
      ['a data URL', 'data:application/pdf;base64,JVBERi0='],
      ['a blob URL', 'blob:http://localhost/1'],
      ['an invalid URL', 'http://[::1'],
      ['an empty string', ''],
      ['a number', 1],
      ['no value', undefined],
    ])('rejects %s', async (_, value) => {
      const { toDocumentUrl } = await load();

      expect(toDocumentUrl(value)).toBeNull();
    });
  });

  describe('toViewerUrl', () => {
    test('adds the viewer parameters as the fragment', async () => {
      const { VIEWER_PARAMETERS, toViewerUrl } = await load();

      expect(toViewerUrl('blob:http://localhost/1')).toBe(`blob:http://localhost/1#${VIEWER_PARAMETERS}`);
    });

    test('keeps a fragment the URL already has', async () => {
      const { toViewerUrl } = await load();

      expect(toViewerUrl('https://example.test/a.pdf#page=2')).toBe('https://example.test/a.pdf#page=2');
    });
  });

  describe('createPdfSettings', () => {
    test('uses the defaults without options', async () => {
      const { createPdfSettings } = await load();

      expect(createPdfSettings(undefined)).toEqual({ height: 320, labels: { title: 'PDF preview' } });
      expect(createPdfSettings(true)).toEqual({ height: 320, labels: { title: 'PDF preview' } });
    });

    test('takes a positive height and the given labels', async () => {
      const { createPdfSettings } = await load();

      expect(createPdfSettings({ height: 480, labels: { title: 'Vista previa' } })).toEqual({
        height: 480,
        labels: { title: 'Vista previa' },
      });
      expect(createPdfSettings({ height: '200' }).height, 'Numeric strings are read as numbers.').toBe(200);
      expect(createPdfSettings({ height: 0.5 }).height, 'Any positive height is kept.').toBe(0.5);
    });

    test.each([0, -1, Number.POSITIVE_INFINITY, Number.NaN, 'tall', null])(
      'falls back to the default height for %s',
      async (height) => {
        const { createPdfSettings } = await load();

        expect(createPdfSettings({ height }).height).toBe(320);
      },
    );
  });

  describe('previewUrl', () => {
    test('shows a seeded PDF entry from its URL', async () => {
      const { previewUrl } = await load();

      expect(previewUrl(seeded())).toBe('https://example.test/report.pdf');
    });

    test('keeps the plain entry of a seeded entry of another type', async () => {
      const { previewUrl } = await load();

      expect(previewUrl(seeded('image/png'))).toBeNull();
    });

    test('keeps the plain entry without a viewer', async () => {
      const { previewUrl } = await load();

      setViewer(false);

      expect(previewUrl(seeded())).toBeNull();
    });

    test.each([
      ['without extension state', { type: 'application/pdf' }],
      ['without preview state', { type: 'application/pdf', extensionState: {} }],
      ['with a cleared URL', { type: 'application/pdf', extensionState: { PdfPreview: { src: null } } }],
    ])('keeps the plain entry %s', async (_, entry) => {
      const { previewUrl } = await load();

      expect(previewUrl(entry)).toBeNull();
    });

    test('shows a file entry only while its object URL is live', async () => {
      const { PdfPreview, previewUrl } = await load();
      const { entryTree } = createPond([PdfPreview]);

      entryTree.insertEntries([pdf()]);

      const entry = entryNamed(entryTree, 'report.pdf');

      expect(previewUrl(entry), 'A live URL is shown.').toBe('blob:http://localhost/1');
      expect(
        previewUrl({ ...entry, extensionState: { PdfPreview: { src: 'blob:http://localhost/9' } } }),
        'An unknown URL is not shown.',
      ).toBeNull();
      expect(
        previewUrl({ ...entry, file: new File(['x'], 'report.pdf', { type: 'text/plain' }) }),
        'A file of another type is not shown.',
      ).toBeNull();

      entryTree.removeEntries(entry.id);

      expect(previewUrl(entry), 'A revoked URL is not shown.').toBeNull();
    });
  });

  describe('appendEntryPdfView', () => {
    test('appends a frame for the entries with a preview to the entry node', async () => {
      const { VIEWER_PARAMETERS, appendEntryPdfView } = await load();
      const template = createFilePondEntryList();

      expect(appendEntryPdfView(template, { height: 480, labels: { title: 'Vista previa' } })).toBe(template);

      const { node, view } = viewNodes(template);

      expect(node.if.test({ entry: seeded() }), 'A previewed entry renders the frame.').toBe(true);
      expect(node.if.test({ entry: seeded('text/plain') }), 'Other entries keep the plain entry.').toBe(false);
      expect(view.key).toBe('entry-pdf-preview');
      expect(view.tag).toBe('iframe');
      expect(view.attrs({ entry: seeded() })).toEqual({
        part: 'entry-pdf-preview',
        title: 'Vista previa',
        height: '480',
        tabindex: '-1',
        loading: 'lazy',
        src: `https://example.test/report.pdf#${VIEWER_PARAMETERS}`,
      });
      expect(Object.keys(view.attrs({ entry: seeded() })).at(-1), 'Lazy loading is set before the URL.').toBe('src');
    });

    test('uses the default height and title', async () => {
      const { appendEntryPdfView } = await load();
      const { view } = viewNodes(appendEntryPdfView(createFilePondEntryList()));

      expect(view.attrs({ entry: seeded() })).toMatchObject({ title: 'PDF preview', height: '320' });
    });
  });

  describe('PdfPreview', () => {
    test('takes its place among FilePond\'s resource extensions, before the views', async () => {
      const { PdfPreview } = await load();
      const names = createFilePondExtensionSet([PdfPreview]).map((extension) => extension.name);

      expect([PdfPreview.name, PdfPreview.type]).toEqual(['PdfPreview', 'resource']);
      expect(names.indexOf('PdfPreview'), 'FilePond installs the extension.').toBeGreaterThan(-1);
      expect(names.indexOf('PdfPreview')).toBeLessThan(names.indexOf('EntryListView'));
    });

    test('gives each PDF file entry an object URL of its file', async () => {
      const { PdfPreview } = await load();
      const { entryTree } = createPond([PdfPreview]);
      const file = pdf();

      entryTree.insertEntries([file, new File(['x'], 'notes.txt', { type: 'text/plain' })]);

      expect(URL.createObjectURL, 'The URL refers to the unread file.').toHaveBeenCalledExactlyOnceWith(file);
      expect(srcOf(entryTree, 'report.pdf')).toBe('blob:http://localhost/1');
      expect(srcOf(entryTree, 'notes.txt'), 'Other files get no URL.').toBeUndefined();
    });

    test('creates no URL without a viewer', async () => {
      const { PdfPreview } = await load();
      const { entryTree } = createPond([PdfPreview]);

      setViewer(false);
      entryTree.insertEntries([pdf()]);

      expect(URL.createObjectURL).not.toHaveBeenCalled();
      expect(srcOf(entryTree, 'report.pdf')).toBeUndefined();
    });

    test('leaves seeded entries to their own URL', async () => {
      const { PdfPreview } = await load();
      const { entryTree } = createPond([PdfPreview], [seeded()]);

      entryTree.insertEntries([seeded()]);

      expect(URL.createObjectURL).not.toHaveBeenCalled();
      expect(entryTree.entries.map((entry) => entry.extensionState.PdfPreview.src)).toEqual([
        'https://example.test/report.pdf',
        'https://example.test/report.pdf',
      ]);
    });

    test('keeps the URL while the entry keeps its file', async () => {
      const { PdfPreview } = await load();
      const { entryTree } = createPond([PdfPreview]);

      entryTree.insertEntries([pdf()]);
      entryTree.updateEntry(entryNamed(entryTree, 'report.pdf'), { state: { checked: true } });

      expect(URL.createObjectURL).toHaveBeenCalledOnce();
      expect(URL.revokeObjectURL).not.toHaveBeenCalled();
    });

    test('replaces the URL when the file of the entry is replaced', async () => {
      const { PdfPreview, previewUrl } = await load();
      const { entryTree } = createPond([PdfPreview]);
      const next = pdf('report.pdf', '%PDF-1.7');

      entryTree.insertEntries([pdf()]);
      entryTree.updateEntry(entryNamed(entryTree, 'report.pdf'), { file: next });

      expect(URL.revokeObjectURL, 'The URL of the replaced file is revoked.').toHaveBeenCalledExactlyOnceWith(
        'blob:http://localhost/1',
      );
      expect(URL.createObjectURL).toHaveBeenLastCalledWith(next);
      expect(previewUrl(entryNamed(entryTree, 'report.pdf'))).toBe('blob:http://localhost/2');
    });

    test('revokes the URL when the file of the entry stops being a PDF', async () => {
      const { PdfPreview, previewUrl } = await load();
      const { entryTree } = createPond([PdfPreview]);

      entryTree.insertEntries([pdf()]);
      entryTree.updateEntry(entryNamed(entryTree, 'report.pdf'), { file: new File(['x'], 'report.pdf') });

      expect(URL.revokeObjectURL).toHaveBeenCalledExactlyOnceWith('blob:http://localhost/1');
      expect(URL.createObjectURL).toHaveBeenCalledOnce();
      expect(previewUrl(entryNamed(entryTree, 'report.pdf'))).toBeNull();
    });

    test('revokes the URL when the entry is removed', async () => {
      const { PdfPreview } = await load();
      const { entryTree } = createPond([PdfPreview]);

      entryTree.insertEntries([pdf('a.pdf'), pdf('b.pdf')]);
      entryTree.removeEntries(entryNamed(entryTree, 'b.pdf').id);

      expect(URL.revokeObjectURL).toHaveBeenCalledExactlyOnceWith('blob:http://localhost/2');

      entryTree.entries = [];

      expect(URL.revokeObjectURL, 'Clearing the list revokes the rest.').toHaveBeenLastCalledWith(
        'blob:http://localhost/1',
      );
      expect(URL.revokeObjectURL).toHaveBeenCalledTimes(2);
    });

    test('revokes every URL when FilePond destroys the extension and stops listening', async () => {
      const { PdfPreview } = await load();
      const { entryTree, manager } = createPond([PdfPreview]);

      entryTree.insertEntries([pdf('a.pdf'), pdf('b.pdf'), pdf('c.pdf')]);
      entryTree.removeEntries(entryNamed(entryTree, 'b.pdf').id);
      manager.destroy();

      expect(URL.revokeObjectURL.mock.calls, 'Each URL is revoked once.').toEqual([
        ['blob:http://localhost/2'],
        ['blob:http://localhost/1'],
        ['blob:http://localhost/3'],
      ]);

      entryTree.insertEntries([pdf('d.pdf')]);
      entryTree.entries = [];
      document.dispatchEvent(violation());

      expect(URL.createObjectURL, 'A destroyed extension creates no URL.').toHaveBeenCalledTimes(3);
      expect(URL.revokeObjectURL, 'A destroyed extension revokes nothing more.').toHaveBeenCalledTimes(3);
    });

    test('gives the kept entries new URLs when FilePond creates the extension again', async () => {
      const { PdfPreview, previewUrl } = await load();
      const { entryTree, manager } = createPond([PdfPreview]);

      entryTree.insertEntries([pdf(), new File(['x'], 'notes.txt', { type: 'text/plain' })]);
      manager.destroy();

      expect(previewUrl(entryNamed(entryTree, 'report.pdf')), 'The revoked URL is not shown.').toBeNull();

      manager.extensions = [PdfPreview];

      expect(URL.createObjectURL).toHaveBeenCalledTimes(2);
      expect(previewUrl(entryNamed(entryTree, 'report.pdf'))).toBe('blob:http://localhost/2');
    });

    test('stops watching for policy violations once destroyed', async () => {
      const first = await load();
      const { manager } = createPond([first.PdfPreview]);

      manager.destroy();
      document.dispatchEvent(violation());

      const { entryTree } = createPond([first.PdfPreview]);

      entryTree.insertEntries([pdf()]);

      expect(srcOf(entryTree, 'report.pdf')).toBe('blob:http://localhost/1');
    });

    test.each([
      ['the scheme', 'blob'],
      ['a full blob URL', 'blob:http://localhost/1'],
    ])('falls back to the plain entry when the page refuses to frame %s', async (_, blockedURI) => {
      const { PdfPreview, previewUrl } = await load();
      const { entryTree } = createPond([PdfPreview], [seeded()]);

      entryTree.insertEntries([pdf('a.pdf'), new File(['x'], 'notes.txt', { type: 'text/plain' })]);
      document.dispatchEvent(violation({ blockedURI }));

      expect(URL.revokeObjectURL).toHaveBeenCalledExactlyOnceWith('blob:http://localhost/1');
      expect(srcOf(entryTree, 'a.pdf'), 'The URL is cleared, so the frame goes away.').toBeNull();
      expect(srcOf(entryTree, 'notes.txt'), 'Entries without a URL are left alone.').toBeUndefined();
      expect(previewUrl(entryNamed(entryTree, 'kept.pdf')), 'Seeded documents are not blob URLs.').toBe(
        'https://example.test/report.pdf',
      );

      entryTree.insertEntries([pdf('b.pdf')]);

      const other = createPond([PdfPreview]);

      other.entryTree.insertEntries([pdf('c.pdf')]);

      expect(URL.createObjectURL, 'No element of the page creates a URL any more.').toHaveBeenCalledOnce();
      expect(srcOf(entryTree, 'b.pdf')).toBeUndefined();
      expect(srcOf(other.entryTree, 'c.pdf')).toBeUndefined();
    });

    test.each([
      ['a report-only policy', { disposition: 'report' }],
      ['another directive', { effectiveDirective: 'img-src' }],
      ['another URL', { blockedURI: 'https://example.test/report.pdf' }],
      ['a URL that ends with blob', { blockedURI: 'https://example.test/blob' }],
      ['another scheme starting with blob', { blockedURI: 'blobby' }],
    ])('keeps previewing after a violation of %s', async (_, overrides) => {
      const { PdfPreview } = await load();
      const { entryTree } = createPond([PdfPreview]);

      entryTree.insertEntries([pdf('a.pdf')]);
      document.dispatchEvent(violation(overrides));
      entryTree.insertEntries([pdf('b.pdf')]);

      expect(URL.revokeObjectURL).not.toHaveBeenCalled();
      expect(srcOf(entryTree, 'a.pdf')).toBe('blob:http://localhost/1');
      expect(srcOf(entryTree, 'b.pdf')).toBe('blob:http://localhost/2');
    });
  });
});
