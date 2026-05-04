const SKIPPED_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG', 'PATH']);

const normalizeWhitespace = (value: string) => {
  return value
    .replace(/\u00a0/g, ' ')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t\f\v]+/g, ' ')
    .replace(/\s*\n\s*/g, ' ')
    .trim();
};

const isElementHidden = (element: HTMLElement) => {
  if (element.hidden || element.getAttribute('aria-hidden') === 'true') {
    return true;
  }

  const styleAttribute = element.getAttribute('style') || '';
  if (/display\s*:\s*none/i.test(styleAttribute) || /visibility\s*:\s*hidden/i.test(styleAttribute)) {
    return true;
  }

  const view = element.ownerDocument?.defaultView;
  if (view?.getComputedStyle) {
    const computedStyle = view.getComputedStyle(element);
    return computedStyle.display === 'none' || computedStyle.visibility === 'hidden';
  }

  return false;
};

const collectNodeText = (node: Node, chunks: string[]) => {
  if (node.nodeType === Node.TEXT_NODE) {
    chunks.push(node.textContent || '');
    return;
  }

  if (node.nodeType !== Node.ELEMENT_NODE) {
    return;
  }

  const element = node as HTMLElement;
  if (SKIPPED_TAGS.has(element.tagName) || element.classList.contains('anticon') || isElementHidden(element)) {
    return;
  }

  if (element.tagName === 'BR') {
    chunks.push('\n');
    return;
  }

  if (element instanceof HTMLInputElement && element.type !== 'hidden') {
    if (element.type === 'checkbox' || element.type === 'radio') {
      chunks.push(element.checked ? 'true' : 'false');
    } else {
      chunks.push(element.value || '');
    }
    return;
  }

  for (const child of Array.from(element.childNodes)) {
    collectNodeText(child, chunks);
  }
};

export const extractCellText = (element: Element | null | undefined) => {
  if (!element) {
    return '';
  }

  const chunks: string[] = [];
  collectNodeText(element, chunks);
  return normalizeWhitespace(chunks.join(' '));
};

export default extractCellText;
