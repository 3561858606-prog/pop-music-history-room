// Conservative matching: aliases, typography and spacing, never fuzzy identity.
export function normalizeAnswer(value) {
  return String(value ?? '').normalize('NFKC').normalize('NFD').replace(/\p{M}/gu, '').normalize('NFC')
    .toLowerCase().replace(/&/g, 'and').replace(/[^\p{L}\p{N}]/gu, '');
}
const parts = value => String(value || '').split(/\s+·\s+/).filter(v => v && !/课件|韩国爵士歌曲/.test(v));
const styleAliases = {
  'standard-pop': ['Traditional Pop', '传统流行', '传统流行音乐', '标准流行', '트래디셔널 팝'],
  'parlor': ['客厅歌曲', '客厅抒情歌'],
  'ragtime': ['拉格泰姆音乐'],
  'early-jazz': ['Dixieland Jazz', '迪克西兰爵士'],
  'dance': ['1920年代舞曲', '1920年代流行舞曲'],
  'tin-pan-alley': ['Tin Pan Alley', 'Crooner', '锡盘巷', '锡盘巷歌曲', '低吟歌手'],
  'swing': ['摇摆乐', '摇摆爵士', 'Big Band', '빅밴드'],
  'afro-cuban': ['Latin Jazz', '拉丁爵士', 'Afro Cuban Jazz'],
  'trot': ['韩国演歌', '트롯'],
  'jazz-song': ['Jazz Song', '爵士歌曲'],
  'manyo': ['漫谣', '趣味歌'],
  'urban-folk': ['城市民歌', '都市民谣'],
  'country-western': ['Country and Western', 'Country', '乡村音乐', '컨트리'],
  'aor': ['AOR', 'Album-Oriented Rock'],
  'funk': ['펑크', '放克乐'],
  'changga': ['Changga', 'Adapted Song', '唱歌', '改编歌谣', '번안가요', '번안곡'],
  'early-korean-song': ['창작가요', '초기 대중가요', '早期韩国歌谣', '韩国创作歌谣'],
};

export function styleNames(style) {
  return [style.label, style.sub, style.ko, ...style.label.split(/\s*[\/·]\s*/),
    ...parts(style.sub), ...parts(style.ko), ...(style.aliases || []), ...(styleAliases[style.id] || [])];
}

// Keep the original style ID for saved work and the site's style families.
export const preferredStyleId = track => track.preferredStyle || track.style;

export function acceptedStyleNames(track, styleById) {
  const primary = preferredStyleId(track);
  const styles = [styleById(primary)];
  if (primary !== track.style) styles.push(styleById(track.style));
  return [...styles.filter(Boolean).flatMap(styleNames), ...(track.courseStyles || [])];
}
