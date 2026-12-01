// 曲目、音源与评分依据见 docs/lecture10-evidence.json。
const publishedMedia = "https://raw.githubusercontent.com/3561858606-prog/pop-music-history-media/285e4429e1dac44c2fae1375a77a1316423f7133/";
// 合并预览在同一端口挂载相邻的站点与媒体目录。正式站读取固定的媒体提交。
const previewUrl = new URL("../", import.meta.url);
const isLocalPreview = ["localhost", "127.0.0.1", "[::1]"].includes(previewUrl.hostname)
  && previewUrl.pathname === "/pop-music-history-room/";
const mediaBase = isLocalPreview
  ? "../../pop-music-history-media/"
  : publishedMedia;

export const lecture10 = {
  "id": 10,
  "label": "1970年代 · 多种流派与韩国流行音乐",
  "ko": "1970년대 대중음악 (2) · 비주류 음악과 한국 대중음악",
  "en": "The 1970s (2): New Scenes and Korean Popular Music",
  "period": "1970–1982 · 硬摇滚 · 放克 · 雷鬼 · 嘻哈 · 韩国流行音乐",
  "count": 19,
  mediaBase
};

export const lecture10Styles = [
  {
    "id": "hard-rock-heavy-metal",
    "label": "Hard Rock / Heavy Metal",
    "sub": "硬摇滚 · 重金属",
    "ko": "하드록 · 하드 록 · 헤비메탈 · 헤비 메탈"
  },
  {
    "id": "new-wave",
    "label": "New Wave",
    "sub": "新浪潮",
    "ko": "뉴 웨이브"
  },
  {
    "id": "reggae",
    "label": "Reggae",
    "sub": "雷鬼 · 雷鬼乐",
    "ko": "레게"
  },
  {
    "id": "hip-hop",
    "label": "Hip Hop",
    "sub": "嘻哈 · 嘻哈音乐",
    "ko": "힙합"
  },
  {
    "id": "korean-folk",
    "label": "Korean Folk",
    "sub": "韩国民谣 · 民谣",
    "ko": "한국 포크 · 포크 · 포크송"
  },
  {
    "id": "trot-rock",
    "label": "Trot Rock",
    "sub": "韩国演歌摇滚 · Trot 摇滚",
    "ko": "트로트 록 · 트로트락 · 트로트 록 음악"
  }
];

export const lecture10Tracks = [
  {
    "id": "t102",
    "deck": 10,
    "slide": 4,
    "sourceType": "audio",
    "src": "audio/t102.mp3",
    "duration": 168.414,
    "song": "Paranoid",
    "songKo": "편집증 환자 · 偏执狂",
    "artist": "Black Sabbath",
    "artistKo": "블랙 새버스 · 黑色安息日",
    "artistRole": "课件音源的演唱者／乐队",
    "year": 1970,
    "yearBasis": "课件标注年份",
    "style": "hard-rock-heavy-metal",
    "releaseYear": 1970,
    "aliases": [
      "偏执症"
    ],
    "artistAliases": [
      "黑色安息日乐队"
    ],
    "versionLabel": "第10讲第4页 · 课件音频",
    "note": "课件与 Black Sabbath 的《Paranoid》录音吻合，采英国 1970 年首发口径。",
    "sources": [
      {
        "label": "第 10 讲课件",
        "deck": 10,
        "slide": 4,
        "media": "Data/media1-13.mp3"
      },
      {
        "label": "Rhino · Paranoid 发行档案",
        "url": "https://media.rhino.com/press-release/black-sabbath-paranoid"
      },
      {
        "label": "发行方试听",
        "url": "https://music.apple.com/us/album/paranoid/785232473?i=785232521&uo=4"
      }
    ]
  },
  {
    "id": "t103",
    "deck": 10,
    "slide": 4,
    "sourceType": "audio",
    "src": "audio/t103.mp3",
    "duration": 367.409,
    "song": "Highway Star",
    "songKo": "하이웨이 스타 · 公路之星",
    "artist": "Deep Purple",
    "artistKo": "딥 퍼플 · 深紫",
    "artistRole": "课件音源的演唱者／乐队",
    "year": 1972,
    "yearBasis": "课件标注年份",
    "style": "hard-rock-heavy-metal",
    "releaseYear": 1972,
    "aliases": [
      "高速公路之星",
      "高速公路明星"
    ],
    "artistAliases": [
      "深紫乐队"
    ],
    "versionLabel": "第10讲第4页 · 课件音频 · 2024 重制",
    "note": "课件音频与《Machine Head》的 2024 重制试听吻合。评分按 1972 年首发，2024 年为后期重制。",
    "sources": [
      {
        "label": "第 10 讲课件",
        "deck": 10,
        "slide": 4,
        "media": "Data/media2-14.mp3"
      },
      {
        "label": "Rhino · Machine Head 的录制",
        "url": "https://www.rhino.com/article/march-1972-deep-purple-release-machine-head"
      },
      {
        "label": "发行方试听",
        "url": "https://music.apple.com/us/album/highway-star-2024-remaster/1728547546?i=1728547735&uo=4"
      }
    ]
  },
  {
    "id": "t104",
    "deck": 10,
    "slide": 4,
    "sourceType": "audio",
    "src": "audio/t104.mp3",
    "duration": 208.771,
    "song": "School’s Out",
    "songKo": "학교는 끝났다 · 放学了",
    "artist": "Alice Cooper",
    "artistKo": "앨리스 쿠퍼 · 爱丽丝·库珀",
    "artistRole": "课件音源的演唱者／乐队",
    "year": 1972,
    "yearBasis": "课件标注年份",
    "style": "hard-rock-heavy-metal",
    "releaseYear": 1972,
    "aliases": [
      "学校放假了",
      "학교는 끝났다"
    ],
    "artistAliases": [
      "艾利斯·库珀",
      "Alice Cooper Band"
    ],
    "versionLabel": "第10讲第4页 · 课件音频",
    "note": "1972 年 Alice Cooper 乐队的同名单曲与专辑。题目沿用课件音源。",
    "sources": [
      {
        "label": "第 10 讲课件",
        "deck": 10,
        "slide": 4,
        "media": "Data/media3-15.mp3"
      },
      {
        "label": "Alice Cooper 官方 · School’s Out",
        "url": "https://alicecooper.com/music/schools-out/"
      },
      {
        "label": "乐队口述 · School’s Out 的创作",
        "url": "https://alicecooper.com/were-the-kids-in-the-back-of-the-class-an-oral-history-of-alice-coopers-schools-out/"
      }
    ]
  },
  {
    "id": "t105",
    "deck": 10,
    "slide": 4,
    "sourceType": "audio",
    "src": "audio/t105.mp3",
    "duration": 484.92,
    "song": "Stairway to Heaven",
    "songKo": "천국으로 가는 계단 · 天堂阶梯",
    "artist": "Led Zeppelin",
    "artistKo": "레드 제플린 · 齐柏林飞艇",
    "artistRole": "课件音源的演唱者／乐队",
    "year": 1973,
    "yearBasis": "课件标注年份",
    "style": "hard-rock-heavy-metal",
    "releaseYear": 1971,
    "aliases": [
      "通往天堂的阶梯",
      "天国的阶梯",
      "天堂之梯"
    ],
    "artistAliases": [
      "齐柏林飞艇乐队",
      "齐柏林飞船"
    ],
    "versionLabel": "第10讲第4页 · 课件音频 · Led Zeppelin IV 录音",
    "note": "课件第 4 页标为 1973，因此本站按 1973 评分。实际试听吻合《Led Zeppelin IV》的录音，官方唱片目录记载该专辑在 1971 年 11 月 8 日发行。",
    "sources": [
      {
        "label": "第 10 讲课件",
        "deck": 10,
        "slide": 4,
        "media": "Data/media4-17.mp3"
      },
      {
        "label": "Led Zeppelin 官方唱片目录 · 1971 年专辑",
        "url": "https://discography.ledzeppelin.com/lz4"
      },
      {
        "label": "发行方试听",
        "url": "https://music.apple.com/us/album/stairway-to-heaven/674271135?i=674272186&uo=4"
      }
    ]
  },
  {
    "id": "t106",
    "deck": 10,
    "slide": 5,
    "sourceType": "audio",
    "src": "audio/t106.mp3",
    "duration": 261.36,
    "song": "Psycho Killer",
    "songKo": "사이코 킬러 · 精神病杀手",
    "artist": "Talking Heads",
    "artistKo": "토킹 헤즈 · 传声头像",
    "artistRole": "课件音源的演唱者／乐队",
    "year": 1977,
    "yearBasis": "课件标注年份",
    "style": "new-wave",
    "releaseYear": 1977,
    "aliases": [
      "心理杀手"
    ],
    "artistAliases": [
      "토킹헤즈",
      "传声头乐队",
      "说话的头"
    ],
    "versionLabel": "第10讲第5页 · 课件音频",
    "note": "评分依据为《Talking Heads: 77》中的 1977 年专辑版。课件把 Talking Heads 放在 New Wave 小节。",
    "sources": [
      {
        "label": "第 10 讲课件",
        "deck": 10,
        "slide": 5,
        "media": "Data/media5-20.mp3"
      },
      {
        "label": "Rhino · Talking Heads: 77",
        "url": "https://www.rhino.com/article/talking-heads-77-turns-40"
      },
      {
        "label": "Rhino · 原专辑与 2024 年再版曲目",
        "url": "https://www.rhino.com/article/talking-heads-reveal-extensive-talking-heads-77-super-deluxe-edition"
      },
      {
        "label": "发行方试听",
        "url": "https://music.apple.com/us/album/psycho-killer-2024-remaster/1765808245?i=1765808258&uo=4"
      }
    ]
  },
  {
    "id": "t107",
    "deck": 10,
    "slide": 6,
    "sourceType": "audio",
    "src": "audio/t107.mp3",
    "duration": 348.072,
    "song": "Give Up the Funk (Tear the Roof off the Sucker)",
    "songKo": "기브 업 더 펑크 · 掀翻屋顶",
    "artist": "Parliament",
    "artistKo": "팔러먼트 · 议会乐队",
    "artistRole": "课件音源的演唱者／乐队",
    "year": 1975,
    "yearBasis": "课件标注年份",
    "style": "funk",
    "releaseYear": 1975,
    "aliases": [
      "Give Up the Funk",
      "Tear the Roof off the Sucker",
      "Tear the Roof off"
    ],
    "artistAliases": [
      "议会",
      "Parliament P-Funk"
    ],
    "versionLabel": "第10讲第6页 · 课件音频 · 专辑版",
    "note": "沿用 1975 年《Mothership Connection》专辑口径，单曲在 1976 年另外发行。此处风格 Funk 指放克。",
    "sources": [
      {
        "label": "第 10 讲课件",
        "deck": 10,
        "slide": 6,
        "media": "Data/media6-23.mp3"
      },
      {
        "label": "Universal Music · Mothership Connection",
        "url": "https://www.udiscovermusic.com/stories/parliament-mothership-connection-album/"
      },
      {
        "label": "发行方试听",
        "url": "https://music.apple.com/us/album/give-up-the-funk-tear-the-roof-off-the-sucker/1440837684?i=1440838031&uo=4"
      }
    ]
  },
  {
    "id": "t108",
    "deck": 10,
    "slide": 8,
    "sourceType": "audio",
    "src": "audio/t108.mp3",
    "duration": 280.944,
    "song": "I Shot the Sheriff",
    "songKo": "난 보안관을 쐈어 · 我射杀了警长",
    "artist": "Bob Marley & The Wailers",
    "artistKo": "밥 말리와 웨일러스 · 鲍勃·马利与哭泣者乐队",
    "artistRole": "课件音源的演唱者／乐队",
    "year": 1973,
    "yearBasis": "课件标注年份",
    "style": "reggae",
    "releaseYear": 1973,
    "aliases": [
      "我开枪打了警长",
      "我枪杀了警长"
    ],
    "artistAliases": [
      "Bob Marley",
      "The Wailers",
      "밥 말리",
      "웨일러스",
      "밥 말리와 더 웨일러스",
      "鲍勃·马利",
      "鲍勃·马利与哀哭者乐队",
      "哭泣者乐队"
    ],
    "versionLabel": "第10讲第8页 · 课件音频 · Burnin’ 录音",
    "note": "课件声音与 The Wailers 的《Burnin’》发行方试听吻合，属 Bob Marley 主唱的 1973 年录音。课件提到的 Eric Clapton 翻唱在 1974 年。",
    "sources": [
      {
        "label": "第 10 讲课件",
        "deck": 10,
        "slide": 8,
        "media": "Data/media7-28.mp3"
      },
      {
        "label": "Bob Marley 官方 · The Wailers 历史",
        "url": "https://www.bobmarley.com/history/"
      },
      {
        "label": "Bob Marley 官方唱片 · Burnin’",
        "url": "https://shop.bobmarley.com/products/burnin-lp"
      },
      {
        "label": "发行方试听",
        "url": "https://music.apple.com/us/album/i-shot-the-sheriff/1445753887?i=1445754507&uo=4"
      }
    ]
  },
  {
    "id": "t109",
    "deck": 10,
    "slide": 10,
    "sourceType": "video",
    "src": "audio/t109.mp3",
    "duration": 359.306,
    "song": "The Message",
    "songKo": "메시지 · 信息",
    "artist": "Grandmaster Flash & the Furious Five",
    "artistKo": "그랜드 마스터 플래시와 퓨리어스 파이브 · 闪电大师与愤怒五人组",
    "artistRole": "课件音源的演唱者／乐队",
    "year": 1982,
    "yearBasis": "课件标注年份",
    "style": "hip-hop",
    "releaseYear": 1982,
    "aliases": [
      "메세지",
      "讯息"
    ],
    "artistAliases": [
      "Grandmaster Flash and the Furious Five",
      "Grandmaster Flash",
      "그랜드마스터 플래시 앤드 더 퓨리어스 파이브",
      "그랜드마스터 플래시와 퓨리어스 파이브",
      "그랜드마스터 플래시",
      "闪电大师",
      "闪电大师和狂怒五人组"
    ],
    "versionLabel": "第10讲第10页 · 课件视频音轨 · 音乐录像",
    "note": "第 9 页给出组合署名、Hip Hop 和 1982 年，第 10 页嵌入音乐录像。练习使用这支录像的音轨。Melle Mel 与 Duke Bootee 承担了主要说唱。",
    "sources": [
      {
        "label": "第 10 讲课件",
        "deck": 10,
        "slide": 10,
        "media": "Data/media8-33.mp4"
      },
      {
        "label": "美国国会图书馆 · The Message 的录制",
        "url": "https://www.loc.gov/static/programs/national-recording-preservation-board/documents/TheMessage.pdf"
      },
      {
        "label": "Rhino · 1982 年专辑 The Message",
        "url": "https://www.rhino.com/product/the-message"
      },
      {
        "label": "发行方试听",
        "url": "https://music.apple.com/us/album/the-message/59389719?i=59389711&uo=4"
      }
    ]
  },
  {
    "id": "t110",
    "deck": 10,
    "slide": 11,
    "sourceType": "audio",
    "src": "audio/t110.mp3",
    "duration": 195.814,
    "song": "아씨",
    "songKo": "小姐 · Lady of the House",
    "artist": "이미자",
    "artistKo": "李美子 · Lee Mi-ja",
    "artistRole": "课件音源的演唱者／乐队",
    "year": 1970,
    "yearBasis": "课件标注年份",
    "style": "trot",
    "releaseYear": 1970,
    "aliases": [
      "Ah Ssi",
      "아씨 주제가"
    ],
    "artistAliases": [
      "Lee Mi Ja",
      "Yi Mi-ja"
    ],
    "versionLabel": "第10讲第11页 · 课件音频 · 电视剧主题歌",
    "note": "李美子演唱的 TBC 电视剧《아씨》主题歌。课件音频对象标注为地球唱片（JLS-120403）转录；具体压片来源按课件记录。",
    "sources": [
      {
        "label": "第 10 讲课件",
        "deck": 10,
        "slide": 11,
        "media": "Data/media12-39.MP3"
      },
      {
        "label": "韩国学中央研究院 · 大众歌谣",
        "url": "https://encykorea.aks.ac.kr/Article/E0014802"
      },
      {
        "label": "Bugs · 1970 年代韩国音乐资料",
        "url": "https://music.bugs.co.kr/musicpost/NR7ULU5MUOOZQBNWOI1I"
      }
    ]
  },
  {
    "id": "t111",
    "deck": 10,
    "slide": 11,
    "sourceType": "audio",
    "src": "audio/t111.mp3",
    "duration": 176.356,
    "song": "고향역",
    "songKo": "故乡站 · Hometown Station",
    "artist": "나훈아",
    "artistKo": "罗勋儿 · Na Hoon-a",
    "artistRole": "课件音源的演唱者／乐队",
    "year": 1972,
    "yearBasis": "课件标注年份",
    "style": "trot",
    "releaseYear": 1972,
    "aliases": [
      "故乡车站",
      "The Station in My Hometown",
      "Gohyangyeok"
    ],
    "artistAliases": [
      "羅勳兒",
      "罗勋아",
      "Na Hun-a"
    ],
    "versionLabel": "第10讲第11页 · 课件音频",
    "note": "课件 1972 年版本与 Na Hoon-a 的后期数字发行试听吻合。封面对应含有该曲的第 7 集。",
    "sources": [
      {
        "label": "第 10 讲课件",
        "deck": 10,
        "slide": 11,
        "media": "Data/media9-36.MP3"
      },
      {
        "label": "1972 年唱片实物 · 고향역／꿈속의 고향",
        "url": "https://www.lpcafe.co.kr/m/product.html?branduid=8868"
      },
      {
        "label": "Bugs · 1972 年歌谣资料和唱片曲目",
        "url": "https://music.bugs.co.kr/musicpd/albumview/6817"
      },
      {
        "label": "发行方试听",
        "url": "https://music.apple.com/us/album/the-station-in-my-hometown/1678031024?i=1678031214&uo=4"
      }
    ]
  },
  {
    "id": "t112",
    "deck": 10,
    "slide": 11,
    "sourceType": "audio",
    "src": "audio/t112.mp3",
    "duration": 212.997,
    "song": "찻집의 고독",
    "songKo": "茶馆的孤独 · Loneliness in a Teahouse",
    "artist": "나훈아",
    "artistKo": "罗勋儿 · Na Hoon-a",
    "artistRole": "课件音源的演唱者／乐队",
    "year": 1972,
    "yearBasis": "课件标注年份",
    "style": "trot",
    "releaseYear": 1972,
    "aliases": [
      "茶室的孤独",
      "The Solitude of a Tea House",
      "찻집의고독"
    ],
    "artistAliases": [
      "羅勳兒",
      "Na Hun-a"
    ],
    "versionLabel": "第10讲第11页 · 课件音频",
    "note": "1972 年发行的第 8 集收录该曲。课件采用课堂所列的罗勋儿版本；同曲有多次再收录和录制。",
    "sources": [
      {
        "label": "第 10 讲课件",
        "deck": 10,
        "slide": 11,
        "media": "Data/media10-37.MP3"
      },
      {
        "label": "Oasis 数字复原 · 나훈아 히트 앨범 8집",
        "url": "https://music.bugs.co.kr/album/360972"
      },
      {
        "label": "韩国学中央研究院 · 大众歌谣",
        "url": "https://encykorea.aks.ac.kr/Article/E0014802"
      }
    ]
  },
  {
    "id": "t113",
    "deck": 10,
    "slide": 11,
    "sourceType": "audio",
    "src": "audio/t113.mp3",
    "duration": 144.707,
    "song": "님과 함께",
    "songKo": "与君同在 · With My Love",
    "artist": "남진",
    "artistKo": "南珍 · Nam Jin",
    "artistRole": "课件音源的演唱者／乐队",
    "year": 1972,
    "yearBasis": "课件标注年份",
    "style": "trot",
    "releaseYear": 1972,
    "aliases": [
      "与你一起",
      "与你同在",
      "With My Darling",
      "With You",
      "Nimgwa Hamkke",
      "임과 함께"
    ],
    "artistAliases": [
      "Namjin"
    ],
    "versionLabel": "第10讲第11页 · 课件音频",
    "note": "1972 年南珍录音。课件音频与他的《Golden Album》发行方试听吻合。",
    "sources": [
      {
        "label": "第 10 讲课件",
        "deck": 10,
        "slide": 11,
        "media": "Data/media11-38.MP3"
      },
      {
        "label": "Bugs · 1970 年代韩国音乐资料",
        "url": "https://music.bugs.co.kr/musicpost/NR7ULU5MUOOZQBNWOI1I"
      },
      {
        "label": "Bugs · 1972 年歌谣资料和唱片曲目",
        "url": "https://music.bugs.co.kr/musicpd/albumview/6817"
      },
      {
        "label": "韩国学中央研究院 · 임과 함께",
        "url": "https://encykorea.aks.ac.kr/Article/E0072210"
      },
      {
        "label": "发行方试听",
        "url": "https://music.apple.com/us/album/with-my-love/1598831767?i=1598831795&uo=4"
      }
    ]
  },
  {
    "id": "t114",
    "deck": 10,
    "slide": 12,
    "sourceType": "audio",
    "src": "audio/t114.mp3",
    "duration": 210.072,
    "song": "아침이슬",
    "songKo": "晨露 · Morning Dew",
    "artist": "김민기",
    "artistKo": "金敏基 · Kim Min-gi",
    "artistRole": "课件音源的演唱者／乐队",
    "year": 1971,
    "yearBasis": "课件标注年份",
    "style": "korean-folk",
    "releaseYear": 1971,
    "aliases": [
      "아침 이슬",
      "清晨的露珠"
    ],
    "artistAliases": [
      "Kim Min Ki",
      "Kim Mingi",
      "김 민기"
    ],
    "versionLabel": "第10讲第12页 · 课件音频 · 金敏基自唱",
    "note": "1971 年梁姬银先发表此歌，金敏基同年录制自唱版。课件音频与金敏基自己的发行方试听吻合，本题的演唱者答金敏基。",
    "sources": [
      {
        "label": "第 10 讲课件",
        "deck": 10,
        "slide": 12,
        "media": "Data/media13-41.mp3"
      },
      {
        "label": "韩国学中央研究院 · 아침 이슬",
        "url": "https://encykorea.aks.ac.kr/Article/E0072209"
      },
      {
        "label": "京畿文化财团 · 金敏基与《晨露》五十周年展览",
        "url": "https://ggcf.kr/attachment/8922/download"
      },
      {
        "label": "发行方试听",
        "url": "https://music.apple.com/us/album/%EC%95%84%EC%B9%A8%EC%9D%B4%EC%8A%AC/1638330849?i=1638331067&uo=4"
      }
    ]
  },
  {
    "id": "t115",
    "deck": 10,
    "slide": 12,
    "sourceType": "audio",
    "src": "audio/t115.mp3",
    "duration": 169.008,
    "song": "그건 너",
    "songKo": "那就是你 · That’s You",
    "artist": "이장희",
    "artistKo": "李章熙 · Lee Jang-hee",
    "artistRole": "课件音源的演唱者／乐队",
    "year": 1973,
    "yearBasis": "课件标注年份",
    "style": "folk-rock",
    "releaseYear": 1973,
    "aliases": [
      "그건너",
      "The One Is You",
      "Geugeon Neo",
      "那是你"
    ],
    "artistAliases": [
      "Lee Jang Hui"
    ],
    "versionLabel": "第10讲第12页 · 课件音频",
    "note": "课件音频与李章熙的发行方试听吻合。风格按木吉他创作与电声乐队的结合归为 Folk Rock。",
    "sources": [
      {
        "label": "第 10 讲课件",
        "deck": 10,
        "slide": 12,
        "media": "Data/media14-42.mp3"
      },
      {
        "label": "Bugs · 그건 너／촛불을 켜세요 再版",
        "url": "https://music.bugs.co.kr/album/8020029"
      },
      {
        "label": "韩国学中央研究院 · 大众歌谣",
        "url": "https://encykorea.aks.ac.kr/Article/E0014802"
      },
      {
        "label": "发行方试听",
        "url": "https://music.apple.com/us/album/%EA%B7%B8%EA%B1%B4-%EB%84%88/1724694711?i=1724694725&uo=4"
      }
    ]
  },
  {
    "id": "t116",
    "deck": 10,
    "slide": 12,
    "sourceType": "audio",
    "src": "audio/t116.mp3",
    "duration": 197.352,
    "song": "물 좀 주소",
    "songKo": "给我一点水 · Give Me Some Water",
    "artist": "한대수",
    "artistKo": "韩大洙 · Hahn Dae-soo",
    "artistRole": "课件音源的演唱者／乐队",
    "year": 1974,
    "yearBasis": "课件标注年份",
    "style": "folk-rock",
    "releaseYear": 1974,
    "aliases": [
      "물 좀 주소!",
      "请给我水",
      "Give Me Water",
      "Mul Jom Juso"
    ],
    "artistAliases": [
      "韓大洙",
      "Han Dae Soo",
      "Hahn Daesoo"
    ],
    "versionLabel": "第10讲第12页 · 课件音频",
    "note": "课件对应韩大洙 1974 年《멀고 먼 길》中的作品，按该专辑发行年评分，归入韩国民谣摇滚。",
    "sources": [
      {
        "label": "第 10 讲课件",
        "deck": 10,
        "slide": 12,
        "media": "Data/media15-43.mp3"
      },
      {
        "label": "韩国文化院 · 1974 年的两首歌",
        "url": "https://www.korean-culture.org/koreanet/view.do?seq=2493"
      },
      {
        "label": "Bugs · 1970 年代韩国音乐资料",
        "url": "https://music.bugs.co.kr/musicpost/NR7ULU5MUOOZQBNWOI1I"
      }
    ]
  },
  {
    "id": "t117",
    "deck": 10,
    "slide": 12,
    "sourceType": "audio",
    "src": "audio/t117.mp3",
    "duration": 271.8,
    "song": "미인",
    "songKo": "美人 · Beautiful Woman",
    "artist": "신중현과 엽전들",
    "artistKo": "申重铉与铜钱乐队 · Shin Jung-hyun & Yup Juns",
    "artistRole": "课件音源的演唱者／乐队",
    "year": 1974,
    "yearBasis": "课件标注年份",
    "style": "rock",
    "releaseYear": 1974,
    "aliases": [
      "美女",
      "Miin",
      "Beautiful Girl"
    ],
    "artistAliases": [
      "申重铉和铜钱乐队",
      "申重铉",
      "신중현",
      "Shin Jung-hyun",
      "Shin Joong Hyun and the Yup Juns",
      "Shin JunHyun & Yupjuns"
    ],
    "versionLabel": "第10讲第12页 · 课件音频 · 课件标注 1974 初版",
    "note": "1974 年同名专辑收录《미인》。课件音频标作「1974 初版」；保留该音源及课件标记，市面另有重录版本。",
    "sources": [
      {
        "label": "第 10 讲课件",
        "deck": 10,
        "slide": 12,
        "media": "Data/media16-44.mp3"
      },
      {
        "label": "1974 年唱片实物 · 신중현과 엽전들",
        "url": "https://lpmuseum.com/article/%EA%B0%A4%EB%9F%AC%EB%A6%AC/8/1001/"
      },
      {
        "label": "Bugs · 1970 年代中后期韩国音乐资料",
        "url": "https://music.bugs.co.kr/musicpost/ZR7KST9S6LAOTC4SH9MB"
      }
    ]
  },
  {
    "id": "t118",
    "deck": 10,
    "slide": 12,
    "sourceType": "audio",
    "src": "audio/t118.mp3",
    "duration": 276.96,
    "song": "고래사냥",
    "songKo": "捕鲸 · Whale Hunting",
    "artist": "송창식",
    "artistKo": "宋昌植 · Song Chang-sik",
    "artistRole": "课件音源的演唱者／乐队",
    "year": 1975,
    "yearBasis": "课件标注年份",
    "style": "folk-rock",
    "releaseYear": 1975,
    "aliases": [
      "猎鲸",
      "Whale Hunt",
      "Gorae Sanyang"
    ],
    "artistAliases": [
      "Song Changsik"
    ],
    "versionLabel": "第10讲第12页 · 课件音频",
    "note": "1975 年电影《바보들의 행진》的插曲。课件录音与宋昌植的发行方试听吻合，按原声带的民谣摇滚归类。",
    "sources": [
      {
        "label": "第 10 讲课件",
        "deck": 10,
        "slide": 12,
        "media": "Data/media17-45.mp3"
      },
      {
        "label": "韩国映像资料院 · 《傻瓜们的行进》与主题歌",
        "url": "https://www.kmdb.or.kr/download/url?fileName=magazine36.pdf&fileUrl=%2Fupload%2Fkmdbupload%2Fstory%2Fwebzine%2F1f34f3c5-16e7-4043-8e24-07b21f7603af.pdf#page=8"
      },
      {
        "label": "Bugs · 바보들의 행진 原声带再版",
        "url": "https://music.bugs.co.kr/album/8014386"
      },
      {
        "label": "发行方试听",
        "url": "https://music.apple.com/us/album/%EA%B3%A0%EB%9E%98%EC%82%AC%EB%83%A5/1640947705?i=1640947712&uo=4"
      }
    ]
  },
  {
    "id": "t119",
    "deck": 10,
    "slide": 13,
    "sourceType": "audio",
    "src": "audio/t119.mp3",
    "duration": 158.472,
    "song": "돌아와요 부산항에",
    "songKo": "回到釜山港 · Come Back to Busan Port",
    "artist": "조용필",
    "artistKo": "赵容弼 · Cho Yong-pil",
    "artistRole": "课件音源的演唱者／乐队",
    "year": 1976,
    "yearBasis": "课件标注年份",
    "style": "trot-rock",
    "releaseYear": 1976,
    "aliases": [
      "부산항에 돌아와요",
      "归来吧釜山港",
      "Return to Pusan Port",
      "Come Back to Busan Harbor"
    ],
    "artistAliases": [
      "趙容弼",
      "Jo Yong-pil"
    ],
    "versionLabel": "第10讲第13页 · 课件音频 · 1976 重录",
    "note": "课件题目使用 1976 年的 Trot Rock 重录口径。赵容弼在 1972 年另有一个早期发行版本。",
    "sources": [
      {
        "label": "第 10 讲课件",
        "deck": 10,
        "slide": 13,
        "media": "Data/media18-49.mp3"
      },
      {
        "label": "韩国电视台 KTV · 1972 与 1976 年版",
        "url": "https://m.ktv.go.kr/program/again/view?content_id=712366&program_id=PG2240033D&unit=333"
      },
      {
        "label": "Seorabul 实体唱片 · 돌아와요 부산항에",
        "url": "https://www.aladin.co.kr/shop/wproduct.aspx?ItemId=267280253"
      },
      {
        "label": "发行方试听",
        "url": "https://music.apple.com/us/album/%EB%8F%8C%EC%95%84%EC%99%80%EC%9A%94-%EB%B6%80%EC%82%B0%ED%95%AD%EC%97%90/1451025187?i=1451025188&uo=4"
      }
    ]
  },
  {
    "id": "t120",
    "deck": 10,
    "slide": 13,
    "sourceType": "audio",
    "src": "audio/t120.mp3",
    "duration": 180.96,
    "song": "오동잎",
    "songKo": "梧桐叶 · Paulownia Leaf",
    "artist": "최헌",
    "artistKo": "崔宪 · Choi Heon",
    "artistRole": "课件音源的演唱者／乐队",
    "year": 1976,
    "yearBasis": "课件标注年份",
    "style": "trot-rock",
    "releaseYear": 1975,
    "aliases": [
      "梧桐树叶",
      "Odongip"
    ],
    "artistAliases": [
      "崔憲",
      "Choe Heon"
    ],
    "versionLabel": "第10讲第13页 · 课件音频",
    "note": "课件正文标 1976，本题沿用该评分年。媒体对象写有 1975，唱片目录的《세월／오동잎》亦有 1975 年发行记录。",
    "sources": [
      {
        "label": "第 10 讲课件",
        "deck": 10,
        "slide": 13,
        "media": "Data/media19-50.mp3"
      },
      {
        "label": "唱片目录 · 세월／오동잎（1975）",
        "url": "https://www.maniadb.com/album/127248"
      },
      {
        "label": "唱片实物 · 세월／오동잎",
        "url": "https://lpmuseum.com/product/%EC%84%B8%EC%9B%94-%EC%98%A4%EB%8F%99%EC%9E%8E/15063/"
      },
      {
        "label": "作曲人安致行访谈 · 오동잎",
        "url": "https://www.trotnews.co.kr/article/1250"
      },
      {
        "label": "发行方试听",
        "url": "https://music.apple.com/us/album/%EC%98%A4%EB%8F%99%EC%9E%8E/1620848645?i=1620848828&uo=4"
      }
    ]
  }
];
