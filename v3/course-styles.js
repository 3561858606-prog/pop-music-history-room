// Each term has an English, Chinese and Korean form. The extra spellings
// retain the wording printed in the slides, including older transliterations.
const genre = (label, sub, ko, ...aliases) => ({label, sub, ko, aliases});

const ragtime = genre('Ragtime', '拉格泰姆', '래그타임', '래그타임 (Rag Time)', 'Rag Time');
const jazz = genre('Jazz', '爵士乐', '재즈', '爵士');
const dixieland = genre('Dixieland Jazz', '迪克西兰爵士', '딕시랜드 재즈');
const danceMusic = genre('Dance Music', '舞曲', '댄스 음악', '舞蹈音乐');
const tinPanAlley = genre('Tin Pan Alley', '锡盘巷歌曲', '틴 팬 앨리', '틴 팬 앨리 (Tin Pan Alley)', '锡盘巷');
const crooner = genre('Crooner', '低吟歌手', '크루너', '크루너 (Crooner)', '低吟唱法');
const standardPop = genre('Standard Pop', '标准流行歌曲', '스탠더드 팝', '스탠더드 팝 (Standard Pop)');
const traditionalPop = genre('Traditional Pop', '传统流行音乐', '트래디셔널 팝', '트레디셔널 팝', '트래디셔날 팝');
const traditionalStandardPop = genre('Traditional Pop / Standard Pop', '传统流行音乐／标准流行歌曲', '트래디셔널 팝/ 스탠더드 팝');
const classicBlues = genre('Classic Blues', '经典蓝调', '클래식 블루스', '클래식 블루스 (Classic Blues)', '经典布鲁斯');
const countryBlues = genre('Country Blues', '乡村蓝调', '컨트리 블루스', '컨트리 블루스 (Country Blues)', '乡村布鲁斯');
const folkBlues = genre('Folk Blues', '民间蓝调', '포크 블루스', '포크 블루스(Folk Blues)', '民谣蓝调', '民间布鲁斯', '民谣布鲁斯');
const hillbilly = genre('Hillbilly', '山地乡村音乐', '힐빌리', '힐빌리(Hillbilly)');
const earlyCountry = genre('Early Country Music', '早期乡村音乐', '초기 컨트리 음악', 'Early Country');
const changga = genre('Changga', '唱歌', '창가', '창가(唱歌)');
const adaptedSong = genre('Adapted Song', '改编歌谣', '번안가요', '번안', '改编歌曲');
const originalPopularSong = genre('Original Popular Song', '原创大众歌谣', '창작 가요', '创作歌谣');
const swing = genre('Swing', '摇摆乐', '스윙');
const bigBandJazz = genre('Big Band Jazz', '大乐队爵士', '빅밴드 재즈');
const kansasCitySwing = genre('Kansas City Swing', '堪萨斯城摇摆乐', '캔자스시티 스윙',
  'Kansas City Jazz', '堪萨斯城爵士', '캔자스시티 재즈',
  'Kansas City Sound', '堪萨斯城风格', '캔자스시티 사운드');
const westernSwing = genre('Western Swing', '西部摇摆', '웨스턴 스윙', '西部摇摆乐');
const countryMusic = genre('Country Music', '乡村音乐', '컨트리 음악', 'Country', '컨트리');
const afroCubanMusic = genre('Afro-Cuban Music', '非洲古巴音乐', '아프로-쿠바 음악', '아프로-쿠반 음악', '아프로 쿠반 음악');
const afroCubanJazz = genre('Afro-Cuban Jazz', '非洲古巴爵士乐', '아프로 쿠반 재즈', '非裔古巴爵士');
const latinJazz = genre('Latin Jazz', '拉丁爵士', '라틴 재즈', '拉丁爵士乐');
const latinMusic = genre('Latin Music', '拉丁音乐', '라틴음악', '라틴 음악');
const trot = genre('Trot', '韩国演歌', '트로트', '韩国特罗特', '特罗特', '트롯');
const koreanJazzSong = genre('Korean Jazz Song', '韩国爵士歌曲', '재즈송', 'Jazz Song', '爵士歌曲');
const manyo = genre('Manyo', '漫谣', '만요', '趣味歌');
const urbanFolk = genre('Urban Folk', '城市民谣', '어반 포크',
  '어번 포크', '어번 포크(Urban Folk)', '어반포크', '都市民谣');
const mambo = genre('Mambo', '曼波', '맘보');
const rhythmAndBlues = genre('Rhythm and Blues', '节奏布鲁斯', '리듬 앤드 블루스',
  '리듬 앤드 블루스 (R&B)', 'R&B', 'Rhythm & Blues', '节奏蓝调', '리듬 앤 블루스');
const jumpBlues = genre('Jump Blues', '跳跃蓝调', '점프 블루스', '점프 블루스(Jump Blues)', '跳跃布鲁斯');
const bluesCrooner = genre('Blues Crooner', '蓝调低吟', '블루스 크루너',
  '블루스 크루너(Blues Crooner)', '蓝调低吟唱法');
const electricBlues = genre('Electric Blues', '电声蓝调', '일렉트릭 블루스',
  '일렉트릭 블루스(Electric Blues)', '电声布鲁斯', '电气布鲁斯');
const countryWestern = genre('Country & Western', '乡村与西部音乐', '컨트리 앤드 웨스턴', 'Country and Western');
const rockRoll = genre('Rock ’n’ Roll', '摇滚乐', '로큰롤', 'Rock and Roll', 'Rock n Roll');
const rockRollCover = genre('Cover-Version Rock ’n’ Roll', '摇滚乐翻唱', '커버버전 로큰롤',
  'Rock and Roll Cover', 'Rock ’n’ Roll Cover', '摇滚翻唱', '커버 버전 로큰롤');
const rhythmAndBluesRock = genre('R&B-Based Rock ’n’ Roll', '节奏布鲁斯系摇滚乐', 'R&B 계열 로큰롤',
  'R&B-Based Rock and Roll', '节奏蓝调系摇滚乐', '리듬 앤드 블루스 계열 로큰롤');
const rockabilly = genre('Rockabilly', '山地摇滚', '로커빌리');
const chicanoRock = genre('Chicano Rock ’n’ Roll', '奇卡诺摇滚', '치카노 로큰롤',
  '치카노 로큰롤(Chicano Rock ‘n’ Roll)', 'Chicano Rock');
const rock = genre('Rock', '摇滚', '록');
const psychedelicRock = genre('Psychedelic Rock', '迷幻摇滚', '사이키델릭 록',
  '사이키델릭', 'Psychedelic', '迷幻');
const sanFranciscoRock = genre('San Francisco Rock', '旧金山摇滚', '샌프란시스코 록');
const soul = genre('Soul', '灵魂乐', '소울', '소울(Soul)');
const countrySong = genre('Country Song', '乡村歌曲', '컨트리 송', '컨트리송');
const bluesRock = genre('Blues Rock', '蓝调摇滚', '블루스 록', '布鲁斯摇滚');
const folkRock = genre('Folk Rock', '民谣摇滚', '포크 록');
const boogalooOrLatinSoul = genre('Boogaloo or Latin Soul', '布加卢或拉丁灵魂乐', '부갈루 혹은 라틴 소울');
const latinPop = genre('Latin Pop', '拉丁流行音乐', '라틴팝', '拉丁流行', '라틴 팝');
const mexicanStyle = genre('Mexican-Style American Music', '墨西哥风格的美国音乐', '멕시코 풍의 미국음악',
  '멕시코풍의 미국 음악');
const koreanPop1960s = genre('1960s Korean Pop', '1960年代韩国流行音乐', '60년대 K-팝',
  '60년대 K 팝', '1960s K-Pop', '60年代韩国流行音乐', '1960년대 한국 대중음악', '1960년대 한국 대중가요');
const wholesomeSongs = genre('Wholesome Song', '健全歌谣', '건전가요',
  'Wholesome Songs', '건전 가요', '健全歌曲');
const funk = genre('Funk', '放克', '펑크(Funk)', '放克乐', '펑크');
const aor = genre('Album-Oriented Rock (AOR)', '专辑导向摇滚', '앨범 성향의 록',
  'AOR', 'Album Oriented Rock', '专辑摇滚', '앨범 지향 록', '앨범 오리엔티드 록');
const latinRock = genre('Latin Rock', '拉丁摇滚', '라틴 록');
const disco = genre('Disco', '迪斯科', '디스코');
const hardRockHeavyMetal = genre('Hard Rock / Heavy Metal', '硬摇滚／重金属', '하드록/ 헤비메탈');
const newWave = genre('New Wave', '新浪潮', '뉴 웨이브');
const postPunk = genre('Post-Punk', '后朋克', '포스트 펑크', 'Post Punk');
const reggae = genre('Reggae', '雷鬼乐', '레게', '레게 (Raggae)', 'Raggae', '雷鬼');
const hipHop = genre('Hip Hop', '嘻哈', '힙합', '힙합 (Hip Hop)', '嘻哈音乐');
const trot1970s = genre('1970s Trot', '1970年代韩国演歌', '1970년대 트로트', '70年代韩国演歌', '70년대 트로트');
const koreanPop1970s = genre('1970s Korean Pop', '1970年代韩国流行音乐', '1970년대 K–팝',
  '1970년대 K-팝', '1970s K-Pop', '70年代韩国流行音乐', '1970年代韩国大众歌谣', '1970년대 한국 대중음악', '1970년대 한국 대중가요');
const trotRock = genre('Trot Rock', '韩国演歌摇滚', '트로트-록', '트로트 록', '트로트락', '演歌摇滚');

const groups = [
  // Lecture 1, p. 13. Pages 14–16 demonstrate the same work in three recordings.
  ['t50 t51 t52', ragtime],
  // Lecture 2, pp. 9–11, 13, 15–16. Whiteman's nickname is not a label for Whispering.
  ['t02', ragtime],
  ['t03', jazz, dixieland],
  ['t04', danceMusic],
  ['t05', tinPanAlley, crooner],
  ['t06 t07', standardPop, tinPanAlley],
  // Lecture 3, pp. 4–8, 13–15.
  ['t08', classicBlues],
  ['t09 t53', countryBlues, folkBlues],
  ['t10', hillbilly, earlyCountry],
  ['t54', changga, adaptedSong],
  ['t55', originalPopularSong],
  // Lecture 4, pp. 2–4 and 6–8. The Basie recording also exemplifies the Kansas City sound.
  ['t11 t13 t14', swing, bigBandJazz],
  ['t12', swing, bigBandJazz, kansasCitySwing],
  ['t15', westernSwing, countryMusic],
  ['t16 t17', afroCubanMusic, afroCubanJazz, latinJazz, latinMusic],
  ['t18 t19 t23', trot],
  ['t20 t21', koreanJazzSong],
  ['t22', manyo],
  // Lecture 5, pp. 5–14, 17. P. 19 lists Korean recordings without a genre.
  ['t24 t25', traditionalStandardPop, traditionalPop, standardPop],
  ['t26', urbanFolk],
  ['t27', mambo, afroCubanMusic],
  ['t28', jumpBlues, rhythmAndBlues],
  ['t29', bluesCrooner, rhythmAndBlues],
  ['t30 t31', electricBlues, rhythmAndBlues],
  ['t32 t33', countryWestern],
  // Lecture 6, pp. 3, 5–10 and 12–14. Cover-version labels apply to the later versions.
  ['t37 t46', rockRoll],
  ['t39 t56', rockRollCover],
  ['t41 t42 t43', rhythmAndBluesRock],
  ['t44', rockabilly, rockRoll],
  ['t45', rockRoll],
  ['t47', traditionalPop, standardPop],
  ['t48 t49', chicanoRock],
  // Lecture 7, pp. 4–15. Lecture 8 p. 2 gives the Blues Rock recap.
  ['t57 t58 t59 t62 t63 t64', rock],
  ['t60', psychedelicRock],
  ['t61', rockRoll],
  ['t65 t66 t67', sanFranciscoRock],
  ['t68 t69 t72 t73 t74', soul],
  ['t70', tinPanAlley],
  ['t71', countrySong],
  ['t75 t76', bluesRock],
  // Lecture 8, pp. 3–10. The later electrified Sound of Silence is a comparison recording.
  ['t77 t79 t80', urbanFolk],
  ['t78', folkRock],
  ['t81', traditionalPop],
  ['t82', boogalooOrLatinSoul, latinPop],
  ['t83', mexicanStyle, latinPop],
  ['t84 t87 t88 t89', koreanPop1960s],
  ['t85 t86', trot],
  ['t90', wholesomeSongs, koreanPop1960s],
  // Lecture 9, pp. 4, 6–10. Lecture 10 p. 3 gives the Korean expansion of AOR.
  ['t91', urbanFolk],
  ['t92', countryWestern],
  ['t93', funk],
  ['t94 t96 t97', aor],
  ['t95 t99', soul],
  ['t98', latinRock],
  ['t100 t101', disco],
  // Lecture 10, pp. 4–13. P. 12 explicitly groups the five listed songs.
  ['t102 t103 t104 t105', hardRockHeavyMetal],
  ['t106', newWave, postPunk],
  ['t107', funk],
  ['t108', reggae],
  ['t109', hipHop],
  ['t110 t111 t112 t113', trot, trot1970s],
  ['t114 t115 t116 t117 t118', koreanPop1970s],
  ['t119 t120', trotRock],
];

export const courseStyleTermsByTrack = Object.fromEntries(groups.flatMap(([ids, ...terms]) =>
  ids.split(' ').map(id => [id, terms])
));

export const courseStylesByTrack = Object.fromEntries(Object.entries(courseStyleTermsByTrack).map(([id, terms]) =>
  [id, [...new Set(terms.flatMap(({label, sub, ko, aliases}) => [label, sub, ko, ...aliases]))]]
));
