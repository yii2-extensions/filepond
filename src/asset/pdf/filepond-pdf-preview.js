/**
 * Native PDF preview for FilePond 5: the `PdfPreview` extension and the entry view that shows a PDF entry in the
 * browser's own PDF viewer.
 *
 * The view is an `<iframe>` below the name, size and status of the entry. A PDF the user chooses is shown from a
 * `blob:` object URL of its `File`, which the browser reads from disk when the viewer loads it; the file is never read
 * into memory for the preview. A seeded entry is shown from the `http:` or `https:` URL the application gives. Only
 * entries of type `application/pdf` are shown, and only while the browser reports an inline PDF viewer
 * (`navigator.pdfViewerEnabled`); every other entry keeps the plain file entry.
 */
import { createExtension } from 'filepond';
import { withNodeTree } from 'filepond/templates';

/**
 * MIME type of the entries the view shows.
 */
export const PDF_TYPE = 'application/pdf';

/**
 * Default preview height in CSS pixels.
 */
export const DEFAULT_HEIGHT = 320;

/**
 * Default accessible name of the preview frame.
 */
export const DEFAULT_LABELS = Object.freeze({ title: 'PDF preview' });

/**
 * Viewer parameters added to a URL without a fragment: no toolbar, page width. Browsers ignore the ones they do not
 * support.
 */
export const VIEWER_PARAMETERS = 'toolbar=0&view=FitH'; // codespell:ignore fith

/**
 * Object URLs created by the extension and not yet revoked. The view shows a file entry only while its URL is listed,
 * so a URL revoked while the entry still refers to it, for example while FilePond re-creates its extensions after the
 * element moves, never reaches a frame.
 */
const liveUrls = new Set();

/**
 * Whether the page refused to frame `blob:` URLs. Set by the first enforced `frame-src` violation of a `blob:` URL: the
 * Content Security Policy applies to the whole document, so every later preview of a file would be blocked as well.
 */
let blobFramesBlocked = false;

/**
 * Returns whether the browser shows PDF files inline. Browsers that download them instead, such as mobile Chrome, or
 * whose user turned the viewer off, report `false`, and browsers without `navigator.pdfViewerEnabled` are treated the
 * same way.
 *
 * @returns {boolean} Whether a PDF loaded in a frame is shown.
 */
export function isViewerEnabled() {
  return globalThis.navigator?.pdfViewerEnabled === true;
}

/**
 * Returns whether a value is a `File` of type `application/pdf`. The type comes from the browser, which derives it from
 * the file name extension, so a file named `.pdf` with another type is not a PDF here.
 *
 * @param {*} file Entry file.
 * @returns {boolean} Whether the file is a PDF.
 */
export function isPdfFile(file) {
  return file instanceof File && file.type === PDF_TYPE;
}

/**
 * Returns the absolute URL of a seeded document when it uses the `http:` or `https:` scheme, resolved against the base
 * URL of the page. Any other value, such as a `javascript:`, `data:` or `blob:` URL, an empty string or a non-string,
 * yields `null`, so a frame never runs a script URL.
 *
 * @param {*} value URL given by the application.
 * @returns {string|null} Absolute URL, or `null`.
 */
export function toDocumentUrl(value) {
  if (typeof value !== 'string' || value === '') {
    return null;
  }

  let url;

  try {
    url = new URL(value, document.baseURI);
  } catch {
    return null;
  }

  return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
}

/**
 * Returns the URL a frame loads: the given URL with {@link VIEWER_PARAMETERS} as its fragment, or the URL unchanged
 * when it already has a fragment, so an application URL such as `report.pdf#page=2` keeps its own parameters.
 *
 * @param {string} url Document URL.
 * @returns {string} Frame URL.
 */
export function toViewerUrl(url) {
  return url.includes('#') ? url : `${url}#${VIEWER_PARAMETERS}`;
}

/**
 * Returns the URL the view shows for an entry, or `null` when the entry keeps the plain file entry: the browser has no
 * inline viewer, the entry is not a PDF, the page refused to frame `blob:` URLs, or the object URL of the entry was
 * revoked. A seeded entry, which holds no `File`, is shown from the URL stored in its `PdfPreview` state.
 *
 * @param {Object} entry FilePond entry.
 * @returns {string|null} Document URL, or `null`.
 */
export function previewUrl(entry) {
  const src = entry.extensionState?.PdfPreview?.src;

  if (!isViewerEnabled() || typeof src !== 'string') {
    return null;
  }

  if (entry.file === undefined) {
    return entry.type === PDF_TYPE ? src : null;
  }

  return isPdfFile(entry.file) && liveUrls.has(src) ? src : null;
}

/**
 * Normalizes the preview settings: a positive height in CSS pixels, {@link DEFAULT_HEIGHT} otherwise, and the labels
 * merged over {@link DEFAULT_LABELS}.
 *
 * @param {{height: *, labels: Object}|*} options Preview options of the widget configuration.
 * @returns {{height: number, labels: {title: string}}} Preview settings.
 */
export function createPdfSettings(options) {
  const height = Number(options?.height);

  return {
    height: Number.isFinite(height) && height > 0 ? height : DEFAULT_HEIGHT,
    labels: { ...DEFAULT_LABELS, ...options?.labels },
  };
}

/**
 * Appends the PDF view to an entry list template. The view renders, for every entry {@link previewUrl} accepts, an
 * `<iframe>` with the `entry-pdf-preview` part, the configured height and the `title` label as its accessible name,
 * after the other nodes of the entry. The frame is not sandboxed, because Chromium refuses to run its PDF viewer in a
 * sandboxed frame, and it loads lazily.
 *
 * The frame is left out of the tab order (`tabindex="-1"`). Chromium's viewer adds one to several tab stops of its own,
 * invisible while its toolbar is hidden, and with several previews on a page it moves the focus out of document order,
 * back to an earlier preview or past the next control. Out of the tab order, Tab goes from the remove button of the
 * entry straight to the next control; the frame keeps its accessible name and scrolls with the pointer.
 *
 * @param {Array} template Entry list template.
 * @param {Object} [options] Preview options, see {@link createPdfSettings}.
 * @returns {Array} The template.
 */
export function appendEntryPdfView(template, options) {
  const { height, labels } = createPdfSettings(options);

  withNodeTree(template).find('entry').append({
    if: {
      test: ({ entry }) => previewUrl(entry) !== null,
      then: {
        key: 'entry-pdf-preview',
        tag: 'iframe',
        attrs: ({ entry }) => ({
          part: 'entry-pdf-preview',
          title: labels.title,
          height: `${height}`,
          tabindex: '-1',
          loading: 'lazy',
          src: toViewerUrl(previewUrl(entry)),
        }),
      },
    },
  });

  return template;
}

function revoke(url) {
  liveUrls.delete(url);
  URL.revokeObjectURL(url);
}

/**
 * Returns whether a Content Security Policy violation is the enforced refusal to frame a `blob:` URL. Browsers report a
 * `blob:` URL by its scheme only.
 */
function blocksBlobFrames({ blockedURI, disposition, effectiveDirective }) {
  return disposition === 'enforce' && effectiveDirective === 'frame-src' && /^blob(:|$)/.test(blockedURI);
}

/**
 * FilePond resource extension that gives every PDF entry holding a `File` an object URL of that file, stored as `src`
 * in its `PdfPreview` state for {@link appendEntryPdfView}.
 *
 * The URL is created when the entry receives its file, and revoked when the file is replaced, when the entry is
 * removed, which includes a form reset and the replacement of the entry of a single-file element, and when FilePond
 * destroys the extension, which it does whenever the element leaves the document, so `yii2FilePond.destroy()` and PJAX
 * leave no URL behind. When FilePond creates the extension again, after the element returns to the document, the
 * entries it still lists receive new URLs. After an enforced `frame-src` violation of a `blob:` URL, the extension
 * revokes its URLs and clears `src`, so the entries show the plain file entry instead of a blocked frame, and creates
 * no URL any more. Without an inline viewer no URL is created.
 */
export const PdfPreview = createExtension({
  name: 'PdfPreview',
  type: 'resource',
  props: {},
  factory: (_, { getEntries, on, setEntryExtensionState }) => {
    const previews = new Map();

    function release(id) {
      const url = previews.get(id);

      if (url !== undefined) {
        previews.delete(id);
        revoke(url);
      }
    }

    function track(entry) {
      release(entry.id);

      if (blobFramesBlocked || !isViewerEnabled() || !isPdfFile(entry.file)) {
        return;
      }

      const url = URL.createObjectURL(entry.file);

      liveUrls.add(url);
      previews.set(entry.id, url);
      setEntryExtensionState(entry, { src: url });
    }

    function onViolation(event) {
      if (!blocksBlobFrames(event)) {
        return;
      }

      blobFramesBlocked = true;
      getEntries()
        .filter((entry) => previews.has(entry.id))
        .forEach((entry) => {
          release(entry.id);
          setEntryExtensionState(entry, { src: null });
        });
    }

    const unsubscribe = [on('updateEntryData', track), on('removeEntry', ({ entry }) => release(entry.id))];

    document.addEventListener('securitypolicyviolation', onViolation);
    getEntries().forEach(track);

    return {
      destroy() {
        document.removeEventListener('securitypolicyviolation', onViolation);
        unsubscribe.forEach((stop) => stop());
        [...previews.keys()].forEach(release);
      },
    };
  },
});
