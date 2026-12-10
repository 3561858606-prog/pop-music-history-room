// The labels preserve the wording on the indicated slides, including equivalent
// spellings used elsewhere in the course for the same genre.
// The IDs describe the recordings in that section, not every artist mentioned on the slide.
const rhythmAndBlues = ['리듬 앤드 블루스 (R&B)', '리듬 앤드 블루스', 'R&B'];
const tinPanAlley = ['틴 팬 앨리', '틴 팬 앨리 (Tin Pan Alley)'];
const urbanFolk = ['어반 포크', '어번 포크', 'Urban Folk'];
const koreanPop1960s = ['60년대 K-팝', '60년대 K 팝', '1960s Korean Pop'];
const groups = [
  // Lecture 1, p. 13. The three video demonstrations are on pp. 14–16.
  ['t50 t51 t52', '래그타임 (Rag Time)', '래그타임', 'Rag Time'],
  // Lecture 2, pp. 9–11, 13, 15–16. P. 11 explains the period's broader use of jazz.
  ['t02', '래그타임'],
  ['t03', '재즈', '딕시랜드 재즈'],
  ['t04', '댄스 음악', '재즈'],
  ['t05', ...tinPanAlley, '크루너 (Crooner)'],
  ['t06 t07', '스탠더드 팝 (Standard Pop)', ...tinPanAlley],
  // Lecture 3, pp. 4–8 and 13. The video examples follow on pp. 6, 14 and 15.
  ['t08', '클래식 블루스 (Classic Blues)'],
  ['t09 t53', '컨트리 블루스 (Country Blues)', '포크 블루스(Folk Blues)', '포크 블루스', 'Folk Blues'],
  ['t10', '힐빌리(Hillbilly)', '초기 컨트리 음악'],
  ['t54', '창가(唱歌)', '번안'],
  ['t55', '창작 가요'],
  // Lecture 4, pp. 2–4 and 6–8.
  ['t11 t13 t14', '스윙', '빅밴드 재즈'],
  ['t12', '스윙', '빅밴드 재즈', '캔자스시티 사운드'],
  ['t15', '웨스턴 스윙', '컨트리 음악'],
  ['t16 t17', '아프로-쿠바 음악', '아프로 쿠반 재즈', '라틴 재즈', '라틴음악'],
  ['t18 t19 t23', '트로트'],
  ['t20 t21', '재즈송'],
  ['t22', '만요'],
  // Lecture 5, pp. 5–14, 17. P. 19 lists Korean recordings without a song-level genre.
  ['t24 t25', '트래디셔널 팝/ 스탠더드 팝', '트래디셔널 팝', '스탠더드 팝'],
  ['t26', '어번 포크(Urban Folk)', ...urbanFolk],
  ['t27', '맘보', '아프로-쿠반 음악'],
  ['t28', '점프 블루스(Jump Blues)', ...rhythmAndBlues],
  ['t29', '블루스 크루너(Blues Crooner)', ...rhythmAndBlues],
  ['t30 t31', '일렉트릭 블루스(Electric Blues)', ...rhythmAndBlues],
  ['t32 t33', '컨트리 앤드 웨스턴'],
  // Lecture 6, pp. 3, 5–10 and 12–14. The two original recordings on p. 5
  // are compared with the later rock 'n' roll covers.
  ['t37 t46', '로큰롤'],
  ['t39 t56', '커버버전 로큰롤'],
  ['t41 t42 t43', 'R&B 계열 로큰롤'],
  ['t44', '로커빌리', '로큰롤'],
  ['t45', '로큰롤'],
  ['t47', '트레디셔널 팝', '스탠더드 팝'],
  ['t48 t49', '치카노 로큰롤(Chicano Rock ‘n’ Roll)'],
  // Lecture 7, pp. 4–15. Lecture 8 p. 2 supplies the Blues Rock recap.
  ['t57 t58 t59 t62 t63 t64', '록'],
  ['t60', '사이키델릭'],
  ['t61', '로큰롤'],
  ['t65 t66 t67', '샌프란시스코 록'],
  ['t68 t69 t72 t73 t74', '소울(Soul)'],
  ['t70', ...tinPanAlley],
  ['t71', '컨트리 송'],
  ['t75 t76', '블루스 록', 'Blues Rock'],
  // Lecture 8, pp. 3–10. The 1964 Sound of Silence in the catalog is the acoustic take.
  ['t77 t79 t80', ...urbanFolk],
  ['t78', '포크 록'],
  ['t81', '트래디셔널 팝', '트래디셔날 팝'],
  ['t82', '부갈루 혹은 라틴 소울', '라틴팝', 'Latin Pop'],
  ['t83', '멕시코 풍의 미국음악', '라틴팝'],
  ['t84 t87 t88 t89', ...koreanPop1960s],
  ['t85 t86', '트로트'],
  ['t90', '건전가요', ...koreanPop1960s],
  // Lecture 9, pp. 4, 6–8. Pp. 9–10 contain the disco clips.
  ['t91', '어반포크', ...urbanFolk],
  ['t92', '컨트리 앤드 웨스턴'],
  ['t93', '펑크(Funk)'],
  // Lecture 10, p. 3 also gives the Korean expansion of AOR.
  ['t94 t96 t97', 'AOR', 'Album Oriented Rock', '앨범 성향의 록'],
  ['t95 t99', '소울'],
  ['t98', '라틴 록'],
  ['t100 t101', '디스코'],
  // Lecture 10, pp. 4–13. P. 12 uses a collective heading for the five songs.
  ['t102 t103 t104 t105', '하드록/ 헤비메탈'],
  ['t106', '뉴 웨이브', '포스트 펑크'],
  ['t107', '펑크(Funk)'],
  ['t108', '레게 (Raggae)', 'Raggae'],
  ['t109', '힙합 (Hip Hop)'],
  ['t110 t111 t112 t113', '트로트', '1970년대 트로트'],
  ['t114 t115 t116 t117 t118', '1970년대 K–팝'],
  ['t119 t120', '트로트-록'],
];

export const courseStylesByTrack = Object.fromEntries(groups.flatMap(([ids, ...labels]) =>
  ids.split(' ').map(id => [id, labels])
));
