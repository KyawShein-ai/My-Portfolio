export function safeImageSrc(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith('//')) return '';
  if (trimmed.startsWith('/')) return trimmed;

  try {
    const url = new URL(trimmed);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
  } catch {
    return '';
  }

  return '';
}

export function safeHttpUrl(value) {
  if (typeof value !== 'string') return '';
  try {
    const url = new URL(value.trim());
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
  } catch {
    return '';
  }
  return '';
}

export function hideBrokenImage(event) {
  const image = event.currentTarget;
  if (image.dataset.failed === '1') return;
  image.dataset.failed = '1';
  image.style.visibility = 'hidden';
}

export function showLoadedImage(event) {
  const image = event.currentTarget;
  image.dataset.failed = '0';
  image.dataset.loaded = '1';
  image.style.visibility = '';
}

export function markCompleteImage(image) {
  if (image?.complete && image.naturalWidth > 0) {
    image.dataset.loaded = '1';
  }
}
