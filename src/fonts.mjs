// Loads brand fonts from config.brand.fonts via FontFace, each with a timeout. Never throws.
// Caller shows the notice on failure; render falls back to system font (ARCHITECTURE.md error table).
export async function loadFonts(config, timeoutMs = 3000) {
  const failed = [];
  await Promise.all((config?.brand?.fonts ?? []).map(async ({ family, file, weight }) => {
    let timer;
    try {
      const face = new FontFace(family, `url(${file})`, { weight: String(weight) });
      await Promise.race([
        face.load(),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error('timeout')), timeoutMs);
        }),
      ]);
      document.fonts.add(face);
    } catch (e) {
      failed.push({ family, file, reason: e?.message ?? String(e) });
    } finally {
      clearTimeout(timer);
    }
  }));
  return { ok: failed.length === 0, failed };
}
