export function nextSequentialId(items = [], prefix = 'REC', padLen = 4) {
  let max = 0;
  const re = new RegExp(`^${prefix}-(\\d+)$`);
  for (const item of items) {
    const match = re.exec(item?.id || '');
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > max) max = num;
    }
  }
  return `${prefix}-${String(max + 1).padStart(padLen, '0')}`;
}
