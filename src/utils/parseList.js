export function parseList(value) {
  if (value == null || value === '') return [];
  if (Array.isArray(value)) {
    return value.filter((item) => item != null && String(item).trim() !== '');
  }
  if (typeof value !== 'string') return [];

  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed.filter((item) => item != null && String(item).trim() !== '');
    }
  } catch {
    // Fall through to a comma-separated list.
  }

  return value.split(',').map((item) => item.trim()).filter(Boolean);
}

export function parseProjectImages(project) {
  if (!project) return [];

  const images = parseList(project.Images);
  if (images.length > 0) return images;
  if (project.Img) return [project.Img];
  return [];
}
