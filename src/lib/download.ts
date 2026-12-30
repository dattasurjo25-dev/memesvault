export async function downloadMemeImage(meme: {
  id: string;
  title: string;
  imageUrl: string;
}): Promise<boolean> {
  const safeBase =
    meme.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || meme.id;

  const guessExt = () => {
    const clean = meme.imageUrl.split('?')[0].toLowerCase();
    if (clean.endsWith('.png')) return 'png';
    if (clean.endsWith('.webp')) return 'webp';
    if (clean.endsWith('.gif')) return 'gif';
    if (meme.imageUrl.startsWith('data:image/png')) return 'png';
    if (meme.imageUrl.startsWith('data:image/webp')) return 'webp';
    if (meme.imageUrl.startsWith('data:image/gif')) return 'gif';
    return 'jpg';
  };

  const filename = `${safeBase}.${guessExt()}`;

  try {
    if (meme.imageUrl.startsWith('data:')) {
      const a = document.createElement('a');
      a.href = meme.imageUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      return true;
    }

    const res = await fetch(meme.imageUrl);
    if (!res.ok) throw new Error('fetch failed');
    const blob = await res.blob();
    const objUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(objUrl), 1500);
    return true;
  } catch {
    const a = document.createElement('a');
    a.href = meme.imageUrl;
    a.download = filename;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
    return false;
  }
}
