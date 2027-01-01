function isLocalDevHttp(url) {
  if (!import.meta.env.DEV || url.protocol !== 'http:') return false;
  return url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname === '[::1]';
}

function isAllowedRemoteUrl(url) {
  if (url.protocol === 'https:') return true;
  return isLocalDevHttp(url);
}

export function safeImageSrc(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith('//')) return '';
  if (/^(javascript|data):/i.test(trimmed)) return '';
  if (trimmed.startsWith('/')) return trimmed;

  try {
    const url = new URL(trimmed);
    if (isAllowedRemoteUrl(url)) return url.href;
  } catch {
    return '';
  }

  return '';
}

export function safeHttpUrl(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith('//')) return '';
  if (/^(javascript|data):/i.test(trimmed)) return '';

  try {
    const url = new URL(trimmed);
    if (isAllowedRemoteUrl(url)) return url.href;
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
