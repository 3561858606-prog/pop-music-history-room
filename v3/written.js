import { FIELDS, NOT_HEARD, valueFor, hasAnswer } from './core.js';

import { normalizeAnswer, styleNames } from './style-names.js';

export { normalizeAnswer } from './style-names.js';
const parts = value => String(value || '').split(/\s+·\s+/).filter(v => v && !/课件|韩国爵士歌曲/.test(v));
const songAliases = {
  t14: ["It Don't Mean a Thing"],
  t21: ['Sing Sing Sing'],
  t27: ['Mambo Number 5', 'Mambo 5', '第五号曼波'],
};
const artistAliases = { t15: ['Bob Wills', '밥 윌스'] };

export function writtenCandidates(track, field, styles, allTracks = []) {
  if (field === 'year') return [String(track.year)];
  if (field === 'artist') {
    const sameArtist = [track, ...allTracks.filter(t => normalizeAnswer(t.artist) === normalizeAnswer(track.artist))];
    return [...new Set([...sameArtist.flatMap(t => [t.artist, ...parts(t.artistKo), ...(t.artistAliases || [])]), ...(artistAliases[track.id] || [])])];
  }
  if (field === 'song') {
    const artistNames = writtenCandidates(track, 'artist', styles, allTracks).map(normalizeAnswer);
    // catalog.aliases also powers search and may contain artist aliases.
    const aliases = (track.aliases || []).filter(a => !artistNames.includes(normalizeAnswer(a)));
    return [track.song, ...parts(track.songKo), ...aliases, ...(songAliases[track.id] || [])];
  }
  const style = styles.find(s => s.id === track.style);
  return [...styleNames(style), ...(track.courseStyles || [])];
}

export function gradeWritten(track, answers, styles, allTracks = []) {
  if (FIELDS.some(({key}) => !hasAnswer(answers[key]))) throw new Error('Complete all four fields first.');
  const fields = FIELDS.map(({key, label}) => {
    const raw = String(answers[key] ?? '').trim();
    const isUnknown = raw === NOT_HEARD || ['没听出来', '不知道', '不确定'].includes(raw);
    let isCorrect = false;
    if (!isUnknown && key === 'year') {
      const year = raw.normalize('NFKC').replace(/\s/g, '').match(/^(\d{4})(?:年)?$/);
      isCorrect = !!year && Number(year[1]) === track.year;
    } else if (!isUnknown) {
      const answer = normalizeAnswer(raw);
      isCorrect = !!answer && writtenCandidates(track, key, styles, allTracks).some(v => normalizeAnswer(v) === answer);
    }
    return {key, label, chosen: isUnknown ? NOT_HEARD : raw, correct: valueFor(track,key), isCorrect, isUnknown, autoCorrect: isCorrect};
  });
  return {score: fields.filter(f => f.isCorrect).length, total:4, fields};
}
