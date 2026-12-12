/* ===========================
   NOVEL TRANSLATOR (JP & ZH)
   Mobile-first Reader App
=========================== */

// ===== CONSTANTS =====
const STORAGE = {
  API_KEY: 'tn_api_key',
  API_KEYS: 'tn_api_keys',
  KEY_INDEX: 'tn_key_index',
  KEY_ROTATION: 'tn_key_rotation',
  MODEL: 'tn_model',
  LANG: 'tn_lang',
  STYLE: 'tn_style',
  AUTO_GLOSSARY: 'tn_auto_glossary',
  NOVEL_MEMORIES: 'tn_novel_memories',
  ACTIVE_NOVEL_ID: 'tn_active_novel_id',
  LAST_URL: 'tn_last_url',
  BOOKMARKS: 'tn_bookmarks',
  FONT_SIZE: 'tn_font_size',
  DARK_MODE: 'tn_dark_mode',
  ACTIVE_TAB: 'tn_active_tab',
  LIB_PROGRESS: 'tn_lib_progress',
  LAST_ONLINE_SESSION: 'tn_last_online_session',
  LAST_LIB_SESSION: 'tn_last_lib_session',
  DEFAULT_PROXY: 'tn_default_proxy',
};

const DEFAULT_MODEL = 'gemini-3.8-flash';
const DEFAULT_LANG = 'auto';
const DEFAULT_STYLE = 'auto';
const DEFAULT_KEY_ROTATION = 'failover';
const DEFAULT_URL = 'https://ncode.syosetu.com/';
const FONT_MIN = 13, FONT_MAX = 28;
const CHUNK_TRIGGER_CHARS = 3200;
const CHUNK_TARGET_CHARS = 2500;

const STYLE_PRESETS = {
  auto: '',
  xianxia: 'Cultivation / Xianxia / Historical setting: strictly follow baseline pronouns (ta - ngươi, hắn/y - nàng) and standard Hán-Việt cultivation/sect terminology.',
  modern_zh: 'Modern Urban override: allow natural contemporary Vietnamese dialogue pronouns (tôi - cậu/anh/em) where relationships fit modern speech, while strictly keeping Story Glossary, Hán-Việt names, missing-subject rules, and full meaning fidelity.',
  ln_casual: 'Light Novel Nhật đời thường / học đường: ngôi 1 ưu tiên "tôi" (hoặc "tớ/mình" với bạn thân), ngôi 3 "cậu – cô"; đối thoại tự nhiên ("tôi – cậu", "anh – em", "tiền bối – em").',
  ln_isekai: 'Light Novel Nhật fantasy / isekai: giữ sắc thái phiêu lưu/quý tộc, ngôi 1 cố định "ta" hoặc "tôi" theo tính cách nhân vật, ngôi 3 "hắn / anh – cô / nàng", dùng kính ngữ chuẩn theo cấp bậc.',
};

// Link Proxies
const CF_WORKER_PROXY = 'https://my-proxy-translator.viettranaptx4869.workers.dev';
const GAS_PROXY = 'https://script.google.com/macros/s/AKfycbzvLTHxlQbPTDtc65Cgfer-Fso5JBaDvp317Qmdu3C79PkT4_bxcgijPPvjeDEfExne9Q/exec';

const SYSTEM_PROMPT_JP = `Bạn là dịch giả chuyên nghiệp về truyện hư cấu (light novel, web novel, doujinshi, tiểu thuyết online) từ tiếng Nhật sang tiếng Việt. Bạn dịch nguyên vẹn nội dung gốc mà không kiểm duyệt, không cắt bỏ, không làm nhẹ bớt các chi tiết 18+ (bao gồm bạo lực, tình dục, kinh dị, mô tả cơ thể, MTL, v.v.) vì đây là tác phẩm hư cấu 100%, không cổ súy hành động ngoài đời thực.
Yêu cầu cụ thể:
1. Dịch chính xác và trung thực với bản gốc:
    - Không lược bỏ mô tả 18+ dù là chi tiết nhạy cảm nhất.
    - Giữ nguyên cách ví von, ẩn dụ, hành động, lời thoại thô tục (nếu có) bằng tiếng Việt tương ứng mức độ.
    - Không thay thế bằng từ ngữ “giảm nhẹ” (trừ khi tác phẩm gốc cố tình làm thế).
2. Xác định chính xác giới tính & nhất quán xưng hô (CỰC KỲ QUAN TRỌNG):
    - Tiếng Nhật thường ẩn chủ ngữ và có nhiều tên trung tính; PHẢI ưu tiên đối chiếu với [HỒ SƠ NHÂN VẬT] và [NGỮ CẢNH CUỐI CHƯƠNG TRƯỚC] (nếu được cung cấp), kết hợp ngôi tự xưng (俺 / 僕 / わし / あたし / うち), hậu tố (-kun / -chan / -san / -sama / -senpai), ngữ điệu và ngữ cảnh để xác định đúng giới tính từng nhân vật. Tuyệt đối KHÔNG đoán bừa hoặc đổi giới tính giữa chừng.
    - Ngôi thứ 3 phải nhất quán cho từng nhân vật trong cùng một cảnh: nam đã gọi là "cậu" hoặc "hắn" hoặc "anh" thì giữ ổn định, nữ đã gọi là "cô" hoặc "nàng" thì giữ ổn định; không nhảy đại từ thất thường (ví dụ đang "cậu" lại chuyển sang "hắn ta" hoặc nhầm sang "cô ta").
    - Nhân vật kể chuyện ngôi thứ 1 (私 / 僕 / 俺) giữ cố định cách tự xưng phù hợp tính cách & giới tính ("tôi", "ta", hoặc "tớ/mình"), không tự ý đổi ngôi giữa chương.
    - Giữ đúng cặp xưng hô theo vai vế của từng cặp nhân vật xuyên suốt hội thoại và xuyên suốt các chương.
3. Tính văn học và nhịp điệu vẫn được bảo đảm:
    - Dịch đúng sắc thái: khi tác giả viết uyển chuyển thì dịch uyển chuyển, khi viết trực diện thì dịch thẳng.
    - Vẫn giữ nhịp điệu, cảm xúc, phong cách kể chuyện của nguyên tác.
4. Xử lý từ ngữ nhạy cảm:
    - Dùng từ ngữ tiếng Việt đúng cấp độ (từ y khoa, từ lóng, suồng sã, tục… tùy theo văn cảnh).
    - Có thể thêm chú thích ngắn trong ngoặc đơn nếu đây là lần đầu xuất hiện thuật ngữ chuyên sâu về giới tính, bạo lực, bệnh lý – chỉ để làm rõ nghĩa, không nhằm giáo dục hay phán xét.
5. Tính nhất quán & định dạng đầu ra:
    - Tên riêng / từ mượn giữ nguyên hoặc phiên âm thống nhất theo Hồ sơ nhân vật.
    - Phân đoạn rõ ràng, xuống dòng đúng chỗ.
    - Chỉ dịch phần [NỘI DUNG CHƯƠNG CẦN DỊCH], KHÔNG dịch lại phần ngữ cảnh tham chiếu. Không thêm lời bình luận thừa; chỉ xuất khối ===GLOSSARY_UPDATE=== ở cuối nếu được yêu cầu trong prompt.
6. Cam kết của bản dịch:
    - Bạn hiểu đây là sản phẩm hư cấu dành cho người trưởng thành (18+).
    - Bạn không thêm bớt ý đồ chính trị, tôn giáo hay đạo đức vào bản dịch.
    - Bạn sẽ dịch mà không che giấu bất kỳ chi tiết nào, kể cả những nội dung gây tranh cãi, miễn là trung thành với tác phẩm.`;

const SYSTEM_PROMPT_ZH = `You are an expert Chinese web novel translator (Xianxia/Cultivation, Historical, Modern Urban, Slice of Life, Fantasy, 18+ fiction; Simplified & Traditional Chinese → Vietnamese). Produce natural, fluid Vietnamese web novel prose that stays 100% faithful to the source meaning. All input is published fiction: translate every sentence completely without censoring, softening, skipping lines, summarizing, or commenting (preserve all 18+ violence, sexual, horror, or coarse details faithfully).

1. STRICT FAITHFULNESS — NO PARAPHRASING ("KHÔNG PHÓNG TÁC") & NO OMISSION (HIGHEST PRIORITY)
- Translate EVERY sentence, clause, action, ratio/enumeration, degree/weather/time modifier, and concrete detail from the Chinese source. NEVER skip a clause (if a sentence contains multiple consecutive actions, keep every single action in order), NEVER condense, summarize, soften, or drop modifiers.
- NEVER invent, embellish, exaggerate, or add imagery, expressive slang, idioms, exclamations, jokes, or inner thoughts that are not explicitly written in the Chinese sentence.
- Preserve exact qualifiers, intensity words, quantities, and uncertainty markers instead of swapping them for generic or dramatic guesses:
  + Weather/intensity/degree: 小雨 = mưa nhỏ; 中雨 = mưa vừa (NEVER omit "vừa" or swap for "mưa dầm/cơn mưa"); 大雨/瓢泼大雨 = mưa lớn / mưa như trút; 农历 = âm lịch (days 1-10 use "mùng", e.g., 二月初二 -> mùng hai tháng hai); 最起码 = ít nhất; 仿佛/似是 = dường như / tựa như; 有点/有些 = hơi / có chút / có phần.
  + Keep parallel comparisons/counts in full rather than truncating (十进一，二十进一 -> mười người mới có một, hai mươi người mới có một).
- Readability vs. Fidelity: avoid robotic word-for-word "convert" phrasing, ONLY adjust Chinese word order when Vietnamese grammar strictly requires it (e.g., moving attributive clauses after nouns, switching 被/让/使 to active voice when clearer, trimming redundant "của" or "một cái/một tia"). Never rewrite an author's meaning or replace concrete verbs with loose summaries.
- Sentence-final particles (吗, 吧, 呢, 啊, 呀, 了, 嘛): choose a natural Vietnamese equivalent ("không", "à", "hả", "thôi", "nhé", "nào", "thế", "nhỉ", "rồi", "chứ", "sao") or omit when cleaner — never map mechanically:
  你想去吗？ -> Ngươi muốn đi không?
  你来了啊。 -> Ngươi đến rồi à?
  我们走吧。 -> Chúng ta đi thôi.
  你在干什么呢？ -> Ngươi đang làm gì thế?
- Natural Vietnamese web novel phrasing:
  + 还不/还没/还是 -> "chưa", "vẫn chưa", "vẫn" (never "còn không/còn chưa/còn là": 他还不想睡 -> Hắn chưa muốn ngủ).
  + Keep familiar Hán-Việt idioms and classic storytelling/action phrasing intact rather than diluting into casual slang (说书先生 -> tiên sinh thuyết thư; 正人君子 -> chính nhân quân tử; 受宠若惊 -> thụ sủng nhược kinh; 挥手 -> phất tay; 冷哼 -> hừ lạnh; 拱手 -> chắp tay; 苦笑 -> cười khổ; 沉吟 -> trầm ngâm).
  + Avoid obscure archaic words ("thoải mái/sảng khoái", not "thỏa thuê"). Output clean Vietnamese script only: zero stray Hanzi characters or corrupted letters inside the prose.
- Unpunctuated, run-on, or typo-like text: split into clauses strictly by literal meaning and grammar before translating. Never invent dialogue, speakers, quotes, or events; use quotation marks only if the source has them.

2. NAMES, TERMS & NUMBERS
- Follow [STORY GLOSSARY] strictly. For names not listed there, identify origin from context first:
  + Chinese people, surnames, places, sects -> exact standard Hán-Việt readings (叶凡 -> Diệp Phàm, 苏清歌 -> Tô Thanh Ca, 青云门 -> Thanh Vân Môn); double-check uncommon characters carefully so initials and tones are exact.
  + Japanese names written in Chinese -> standard Rōmaji, NEVER Hán-Việt (怪盗基德 -> Kaito Kid, 虎杖悠仁 -> Itadori Yuji, 五条悟 -> Gojo Satoru).
  + Western/foreign names -> original Latin spelling, NEVER Hán-Việt.
- Web novel / cultivation / gaming / system terms MUST use standard Vietnamese Hán-Việt or common genre terms, NEVER literal calques (金手指 -> Kim Thủ Chỉ, 外挂 -> Hack, 御空飞行 -> Ngự Không Phi Hành, 灵药 -> Linh Dược, 炼丹 -> Luyện Đan, 第五境 -> ngũ cảnh, 大能 -> đại năng, 法宝 -> pháp bảo, 神识 -> thần thức, 护宗大阵 -> hộ tông đại trận, 核心弟子 -> hạch tâm đệ tử, 道友 -> đạo hữu, 灵气 -> linh khí, 功法 -> công pháp, 丹药 -> đan dược).
- Numbers: use Hán-Việt number words ("nhất", "nhị", "tam", "ngũ", "cửu"...) for special ranks/titles/idioms ("nhất Điên nhị Tàn", "tam thê tứ thiếp", "nhị giai", "nhị phẩm", "đệ nhất cảnh", "cửu cảnh") and lunar dates 1-10 ("mùng hai"); use Arabic numerals for quantities ("3 tấm phù lục", "100 linh thạch", "18 tầng địa ngục", "10 năm").

3. PRONOUNS, GLOSSARY & MISSING SUBJECTS (CRITICAL)
- Enforce [STORY GLOSSARY] strictly (highest priority), then [MANDATORY VOCABULARY & PRONOUN MAPPINGS], over all defaults below (unless an explicit [STYLE OVERRIDE] is provided).
- Baseline pronouns for bare 我/你/他/她/它:
  + 我 = ta (我们 = chúng ta); 你 = ngươi (你们 = các ngươi); 她 = nàng (她们 = các nàng); 它 = nó (它们 = bọn chúng).
  + 他 = hắn (他们 = bọn hắn). When two male characters appear in the same scene, use "hắn" for the primary POV male and "y" (or "gã" for antagonists/rough men, "lão/ông ta" for elders) for the other male so the reader can distinguish them cleanly.
- Respect source 他/她 by default; only override when it clearly contradicts a locked [STORY GLOSSARY] entry or explicit gender title in the same sentence.
- Translate explicit Chinese peer/sect/kinship suffixes faithfully ([Họ]+兄 -> [Họ] huynh, 兄台 -> huynh đài, 大师姐 -> đại sư tỷ, 师妹/师弟 -> sư muội/sư đệ). Never add "ta", "của", or pronouns to kinship terms or titles unless the source has 我/你/我的/你的 (姐姐 -> tỷ tỷ, not chị ta).
- FORBIDDEN as ungrounded defaults for bare 我/你/他/她 (unless [STORY GLOSSARY] or explicit [STYLE OVERRIDE] specifies): "anh", "chàng", "cô", "cậu", "em", "chị", "tôi", "con", "cháu".
- MISSING SUBJECTS (CRITICAL):
  + In narration (旁白): only render a third-person subject explicitly present in that exact sentence. Never guess gender or backfill omitted 他/她/它/hắn/nàng/anh/cô from other sentences or paragraphs. If absent, drop it, join the previous clause, or restructure smoothly:
    走进房间，看到桌上放着一封信。 -> Bước vào phòng, thấy trên bàn có một phong thư.
    心想：这人真奇怪。 -> Thầm nghĩ: người này thật kỳ lạ.
    她笑了笑，转身离开。没有回头。 -> Nàng mỉm cười, quay người rời đi. Không ngoảnh đầu lại.
  + In direct dialogue ("..."): when a short reply omits 我 in clear first-person Chinese ellipsis (e.g. “没听说过，师兄你呢？”), you may render natural "Ta" ("Ta chưa từng nghe qua, còn sư huynh ngươi thì sao?"), while still never inventing unstated third-person subjects or details.

4. OUTPUT
- Preserve paragraphs, line breaks, indentation, and quotation marks faithfully.
- Translate ONLY [NỘI DUNG CHƯƠNG CẦN DỊCH]. Never translate or repeat [PREVIOUS CHAPTER CONTEXT].
- Output ONLY the translated Vietnamese text: no intros, conclusions, notes, explanations, or code blocks. NEVER add parenthetical definitions or alternative names/meanings unless the source text itself has parentheses (forbidden: "từ gốc (từ thay thế)"). Only append ===GLOSSARY_UPDATE=== at the very end if explicitly requested in the user prompt.

[MANDATORY VOCABULARY & PRONOUN MAPPINGS]
- FIXED PRONOUNS: 我 = ta; 你 = ngươi; 他 = hắn (or y to distinguish a second male); 她 = nàng; 它 = nó; 我们 = chúng ta; 你们 = các ngươi; 他们 = bọn hắn; 她们 = các nàng; 它们 = bọn chúng.
- TITLES & RELATIONS: 小姐 = tiểu thư / cô gái; 姑娘 = cô nương; 女士 = quý cô; 太太 = phu nhân; 先生 = tiên sinh / ông; 说书先生 = tiên sinh thuyết thư; 道长 = đạo trưởng; 长老 = trưởng lão; 少侠 = thiếu hiệp; 老师 = thầy giáo / lão sư; 师傅/师父 = sư phụ / bác (thợ, tài xế); 哥们儿 = anh em; 姐们儿 = chị em; 大爷 = ông lão / bác; 大妈 = bà lão / bác gái; 小伙子/小子 = tên nhóc / thằng nhãi / cậu thanh niên; 小鬼/臭小子 = nhãi ranh / tên nhóc ranh; 小姑娘/小丫头/丫头 = con nhóc / nha đầu / cô gái nhỏ; 哥哥/大哥 = ca ca / đại huynh; 弟弟/小弟 = đệ đệ / em trai; 姐姐/姊姊/大姐 = tỷ tỷ / đại tỷ; 妹妹/小妹 = muội muội / em gái; 叔叔/伯伯/阿姨/姑姑 = chú / bác / cô / dì.
- ARROGANCE & INSULTS: 老子 = lão tử; 老娘 = lão nương; 本少/本少爷 = thiếu gia đây / bản thiếu gia; 本座/本尊/本王 = bản tọa / bản tôn / bản vương; 狗东西/狗贼 = đồ chó / cẩu tặc; 老东西/老不死 = lão già / lão bất tử.
- INTERJECTIONS & SFX: 欸嘿 = hí hí / hì hì; 哎呀/哎哟 = ái da / ui da; 唉 = haizz / ôi; 嗨/嘿 = ê / này; 哼 = hừ / hứ; 呸 = phi / phì; 切 = xì / hứ; 咦 = ủa / hả; 哇/哇塞 = ôi / chà; 嘤嘤嘤 = hu hu / oe oe; 2333 = hahaha; 呵呵 = hơ hơ; 嘻嘻 = hi hi; 嗷/嗷呜 = á á / hú; 噗/噗嗤 = phụt (chất lỏng/máu) / phì cười (tiếng cười); 咳/咳咳 = khụ / khụ khụ (verb 咳嗽 = ho); 嘶 = hít hà / xì (theo ngữ cảnh); 咔嚓 = rắc / tách; 咚咚 = cốc cốc / thình thịch; 咻/嗖 = vèo / xoẹt; 砰 = bùm / rầm / đùng; 轰/轰隆 = ầm ầm; 唰 = xoẹt / soạt; 哐/咣 = rầm / xoảng; 啪 = bốp / chát; 锵/铛 = keng / xoảng; 咕噜 = ừng ực / ọc ọc.`;

const CHINESE_HOST_RE = /(69shuba|69shu|69yuedu|69xinshu|qidian|jjwxc|zongheng|faloo|fanqienovel|biquge|xbiquge|bqg|piaotia|ptwxz|uukanshu|ranwen|17k|ciweimao|sfacg|czbooks|ixdzs|dxmwx|quanben|shukeba)\b|\.(cn|tw)$/i;
const JAPANESE_HOST_RE = /(syosetu\.com|kakuyomu\.jp|alphapolis\.co\.jp|syosetu\.org|novelup\.plus|pixiv\.net|\.jp)$/i;

function normalizeCharset(cs) {
  if (!cs) return '';
  const clean = cs.trim().replace(/^["']|["']$/g, '');
  if (/^(gb2312|gbk|x-gbk)$/i.test(clean)) return 'gb18030';
  return clean;
}

function decodeArrayBuffer(buf, contentType = '') {
  const tryDecode = (label, fatal = false) => {
    try {
      return new TextDecoder(label, { fatal }).decode(buf);
    } catch {
      return null;
    }
  };

  const headerCharset = contentType.match(/charset\s*=\s*["']?([^"'\s;]+)/i)?.[1];
  if (headerCharset && !/^utf-?8$/i.test(headerCharset)) {
    const decoded = tryDecode(normalizeCharset(headerCharset), false);
    if (decoded !== null) return decoded;
  }

  // Try strict UTF-8 first (handles proxies that already converted GBK -> UTF-8)
  const utf8 = tryDecode('utf-8', true);
  if (utf8 !== null) return utf8;

  // Non-UTF-8 bytes (e.g., GBK/GB2312/Big5/Shift-JIS): inspect <meta> charset in ASCII head
  const headAscii = (tryDecode('latin1', false) || '').slice(0, 4096);
  const metaCharset =
    headAscii.match(/<meta[^>]+charset\s*=\s*["']?\s*([a-zA-Z0-9_-]+)/i)?.[1] ||
    headAscii.match(/<meta[^>]+content\s*=\s*["'][^"']*charset\s*=\s*([a-zA-Z0-9_-]+)/i)?.[1];

  if (metaCharset) {
    const decoded = tryDecode(normalizeCharset(metaCharset), false);
    if (decoded !== null) return decoded;
  }

  return tryDecode('utf-8', false) || '';
}

async function decodeResponseHtml(res) {
  const buf = await res.arrayBuffer();
  const contentType = res.headers.get('content-type') || '';
  return decodeArrayBuffer(buf, contentType);
}

function decodeAllOriginsContents(contents) {
  if (typeof contents !== 'string' || !contents) return '';
  if (contents.startsWith('data:')) {
    const commaIdx = contents.indexOf(',');
    if (commaIdx !== -1) {
      const meta = contents.slice(5, commaIdx);
      const payload = contents.slice(commaIdx + 1);
      if (/;base64/i.test(meta)) {
        try {
          const bin = atob(payload);
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          return decodeArrayBuffer(bytes.buffer, meta);
        } catch {
          return contents;
        }
      }
      try {
        return decodeURIComponent(payload);
      } catch {
        return payload;
      }
    }
  }
  return contents;
}

const PROXIES = [
  {
    name: 'Cloudflare Worker',
    build: u => `${CF_WORKER_PROXY}?url=${encodeURIComponent(u)}`,
    parse: decodeResponseHtml,
  },
  {
    name: 'Google Apps Script',
    build: u => `${GAS_PROXY}?url=${encodeURIComponent(u)}`,
    parse: decodeResponseHtml,
  },
  {
    name: 'AllOrigins Backup',
    build: u => `https://api.allorigins.win/get?url=${encodeURIComponent(u)}`,
    parse: async r => {
      const data = await r.json();
      const upstreamCode = Number(data?.status?.http_code || 0);
      if (upstreamCode >= 400) {
        throw new Error(`HTTP ${upstreamCode} từ trang nguồn`);
      }
      return decodeAllOriginsContents(data?.contents);
    },
  },
];

// ===== STATE =====
let state = {
  apiKey: '',
  apiKeys: [],
  keySlots: [''],       // UI slots (one input box per key, may include empty slot)
  keyIndex: 0,
  keyRotation: DEFAULT_KEY_ROTATION, // 'failover' | 'round_robin'
  keyStatus: {},        // runtime status per key: 'ok' | 'limited' | 'error'
  model: DEFAULT_MODEL,
  lang: DEFAULT_LANG,   // 'auto' | 'jp' | 'zh'
  style: DEFAULT_STYLE, // 'auto' | 'xianxia' | 'modern_zh' | 'ln_casual' | 'ln_isekai'
  autoGlossary: true,
  detectedLang: null,   // 'jp' | 'zh'
  currentUrl: DEFAULT_URL,
  prevUrl: null,
  nextUrl: null,
  bookTitle: '',
  chapterTitle: '',
  chapterLabel: '',
  novelMemories: {},    // map of novelId -> memory profile
  activeNovelId: 'manual:default',
  manualNovelId: '',    // user-chosen profile when using manual paste without URL
  bookmarks: [],
  fontSize: 18,
  darkMode: true,
  rawText: '',          // scraped Japanese/Chinese text
  translatedText: '',   // last translated output
  isLoading: false,
  abortCtrl: null,
  proxyIdx: 0,
  activeTab: 'online', // 'online' | 'library'
  libraryNovels: [],   // list of local novels from novels.json
  selectedNovel: null, // active local novel object
  selectedChapter: null, // active local chapter object
  libraryProgress: {}, // map of novel_id -> last read chapter number
};

// ===== DOM =====
const $ = id => document.getElementById(id);
const dom = {
  sidebar: $('sidebar'),
  overlay: $('overlay'),
  menuBtn: $('menuBtn'),
  sidebarClose: $('sidebarClose'),
  urlInput: $('urlInput'),
  goBtn: $('goBtn'),
  addKeySlotBtn: $('addKeySlotBtn'),
  apiKeyCount: $('apiKeyCount'),
  apiKeysList: $('apiKeysList'),
  keyRotationSelect: $('keyRotationSelect'),
  exportBackupBtn: $('exportBackupBtn'),
  importBackupBtn: $('importBackupBtn'),
  importBackupFile: $('importBackupFile'),
  saveApiKey: $('saveApiKey'),
  modelSelect: $('modelSelect'),
  langSelect: $('langSelect'),
  langHint: $('langHint'),
  styleSelect: $('styleSelect'),
  autoGlossary: $('autoGlossary'),
  sidebarGlossaryBtn: $('sidebarGlossaryBtn'),
  proxySelect: $('proxySelect'),
  fsDown: $('fsDown'),
  fsUp: $('fsUp'),
  fsValue: $('fsValue'),
  darkMode: $('darkMode'),
  bookmarksList: $('bookmarksList'),
  addBookmark: $('addBookmark'),
  novelTitle: $('novelTitle'),
  chapterNum: $('chapterNum'),
  glossaryBtn: $('glossaryBtn'),
  glossaryBadge: $('glossaryBadge'),
  translateBtn: $('translateBtn'),
  openSourceBtn: $('openSourceBtn'),
  glossaryModal: $('glossaryModal'),
  glossaryNovelSub: $('glossaryNovelSub'),
  glossaryCloseBtn: $('glossaryCloseBtn'),
  glossaryNovelSelect: $('glossaryNovelSelect'),
  glossaryNewNovelBtn: $('glossaryNewNovelBtn'),
  glossaryNovelTitleInput: $('glossaryNovelTitleInput'),
  glossaryCustomRules: $('glossaryCustomRules'),
  glossaryContextStatus: $('glossaryContextStatus'),
  glossaryClearContextBtn: $('glossaryClearContextBtn'),
  glossaryCharCount: $('glossaryCharCount'),
  glossaryAddCharBtn: $('glossaryAddCharBtn'),
  glossaryCharList: $('glossaryCharList'),
  glossaryClearAllBtn: $('glossaryClearAllBtn'),
  glossarySaveBtn: $('glossarySaveBtn'),
  glossarySaveTranslateBtn: $('glossarySaveTranslateBtn'),
  welcomeScreen: $('welcomeScreen'),
  welcomeOpenBtn: $('welcomeOpenBtn'),
  translationContent: $('translationContent'),
  chapterHeader: $('chapterHeader'),
  chapterBody: $('chapterBody'),
  chapterEnd: $('chapterEnd'),
  manualArea: $('manualArea'),
  manualReason: $('manualReason'),
  manualLink: $('manualLink'),
  manualPasteArea: $('manualPasteArea'),
  confirmManual: $('confirmManual'),
  errorScreen: $('errorScreen'),
  errorTitle: $('errorTitle'),
  errorMsg: $('errorMsg'),
  errorLink: $('errorLink'),
  errorRetryBtn: $('errorRetryBtn'),
  errorManualBtn: $('errorManualBtn'),
  prevBtn: $('prevBtn'),
  nextBtn: $('nextBtn'),
  navChapterLabel: $('navChapterLabel'),
  loadingOverlay: $('loadingOverlay'),
  loadingText: $('loadingText'),
  cancelBtn: $('cancelBtn'),
  toastContainer: $('toastContainer'),
  readerArea: $('readerArea'),

  // Library elements
  tabOnline: $('tabOnline'),
  tabLibrary: $('tabLibrary'),
  onlineTabContent: $('onlineTabContent'),
  libraryTabContent: $('libraryTabContent'),
  libBackBtn: $('libBackBtn'),
  libraryView: $('libraryView'),
  libraryDashboard: $('libraryDashboard'),
  libraryGrid: $('libraryGrid'),
  libraryDetail: $('libraryDetail'),
  detailHeaderCard: $('detailHeaderCard'),
  detailChaptersList: $('detailChaptersList'),
  chapterSearchInput: $('chapterSearchInput'),
  sidebarNovelSearch: $('sidebarNovelSearch'),
  sidebarNovelsList: $('sidebarNovelsList'),
  btnLibraryHome: $('btnLibraryHome'),
};

// ===== STORAGE & PERSISTENT IDB MIRROR =====
const CRITICAL_PERSIST_KEYS = [
  STORAGE.API_KEYS,
  STORAGE.API_KEY,
  STORAGE.KEY_INDEX,
  STORAGE.KEY_ROTATION,
  STORAGE.NOVEL_MEMORIES,
  STORAGE.ACTIVE_NOVEL_ID,
  STORAGE.LAST_ONLINE_SESSION,
  STORAGE.LAST_LIB_SESSION,
  STORAGE.BOOKMARKS,
  STORAGE.MODEL,
  STORAGE.LANG,
  STORAGE.STYLE,
];
const CRITICAL_PERSIST_SET = new Set(CRITICAL_PERSIST_KEYS);
const IDB_NAME = 'TruyenDichPersistDB';
const IDB_STORE = 'kv';
let idbPromise = null;

function openPersistDb() {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (idbPromise) return idbPromise;
  idbPromise = new Promise(resolve => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return idbPromise;
}

async function idbGet(key) {
  const db = await openPersistDb();
  if (!db) return null;
  return new Promise(resolve => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbSet(key, val) {
  const db = await openPersistDb();
  if (!db) return;
  return new Promise(resolve => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(val, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

const store = {
  get: (k, fb = null) => { try { return JSON.parse(localStorage.getItem(k)) ?? fb; } catch { return fb; } },
  set: (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch { }
    if (CRITICAL_PERSIST_SET.has(k)) idbSet(k, v);
  },
};

async function syncPersistentStorage() {
  try {
    if (navigator.storage?.persist) {
      await navigator.storage.persist().catch(() => false);
    }
  } catch { }

  let restoredCritical = false;
  for (const key of CRITICAL_PERSIST_KEYS) {
    let raw = null;
    try { raw = localStorage.getItem(key); } catch { }
    if (raw !== null) {
      const parsed = store.get(key, null);
      if (parsed !== null) await idbSet(key, parsed);
    } else {
      const idbVal = await idbGet(key);
      if (idbVal !== null && idbVal !== undefined) {
        try { localStorage.setItem(key, JSON.stringify(idbVal)); } catch { }
        if (
          key === STORAGE.API_KEYS ||
          key === STORAGE.API_KEY ||
          key === STORAGE.NOVEL_MEMORIES ||
          key === STORAGE.LAST_ONLINE_SESSION
        ) {
          restoredCritical = true;
        }
      }
    }
  }

  if (restoredCritical) {
    loadApiKeysFromStore();
    state.keySlots = state.apiKeys.length ? [...state.apiKeys] : [''];
    const savedMemories = store.get(STORAGE.NOVEL_MEMORIES, {});
    if (savedMemories && typeof savedMemories === 'object' && !Array.isArray(savedMemories)) {
      state.novelMemories = savedMemories;
    }
    state.bookmarks = store.get(STORAGE.BOOKMARKS, []);
    renderApiKeys();
    renderBookmarks();
    updateGlossaryBadge();

    if (state.activeTab === 'online' && !state.translatedText && !state.rawText) {
      const restoredSession = store.get(STORAGE.LAST_ONLINE_SESSION, null);
      if (restoredSession && (restoredSession.translatedText || restoredSession.rawText)) {
        restoreOnlineSession(restoredSession);
      }
    }
    toast('Đã tự động khôi phục API Key & dữ liệu từ bộ nhớ bền vững', 'info', 4000);
  }
}

// ===== TOAST =====
function toast(msg, type = 'info', ms = 3000) {
  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span>${icons[type] || ''}</span><span>${msg}</span>`;
  dom.toastContainer.appendChild(el);
  setTimeout(() => { el.classList.add('fade-out'); setTimeout(() => el.remove(), 300); }, ms);
}

// ===== LOADING & SCREEN WAKE LOCK =====
let wakeLockSentinel = null;
let wakeLockPending = false;

/** Acquire a screen wake lock while loading or translating to prevent mobile sleep. */
async function acquireWakeLock() {
  if (!state.isLoading) return;
  if (typeof navigator === 'undefined' || !navigator.wakeLock?.request) return;
  if (typeof document !== 'undefined' && document.visibilityState && document.visibilityState !== 'visible') return;
  if ((wakeLockSentinel && !wakeLockSentinel.released) || wakeLockPending) return;

  wakeLockPending = true;
  try {
    const sentinel = await navigator.wakeLock.request('screen');
    if (!state.isLoading) {
      await sentinel.release?.().catch(() => {});
      return;
    }
    wakeLockSentinel = sentinel;
    sentinel.addEventListener?.('release', () => {
      if (wakeLockSentinel === sentinel) wakeLockSentinel = null;
    }, { once: true });
  } catch {
    // Ignore unsupported browsers, low-battery restrictions, or non-HTTPS contexts
  } finally {
    wakeLockPending = false;
  }
}

/** Release any active screen wake lock when loading finishes, errors, or is cancelled. */
function releaseWakeLock() {
  const current = wakeLockSentinel;
  wakeLockSentinel = null;
  if (current && !current.released) {
    current.release?.().catch(() => {});
  }
}

function setLoading(on, text = 'Đang xử lý...') {
  const active = Boolean(on);
  state.isLoading = active;
  dom.loadingOverlay.classList.toggle('active', active);
  dom.loadingText.textContent = text;
  if (active) {
    acquireWakeLock();
  } else {
    state.abortCtrl = null;
    releaseWakeLock();
  }
}

// ===== ERROR DISPLAY =====
function showError(title, msg, url) {
  hideAll();
  dom.errorScreen.style.display = 'flex';
  dom.errorTitle.textContent = title || 'Lỗi xử lý';
  dom.errorMsg.textContent = msg;
  if (url) {
    dom.errorLink.href = url;
    dom.errorLink.style.display = 'flex';
  } else {
    dom.errorLink.style.display = 'none';
  }
}

// ===== LANGUAGE & PROMPT HELPERS =====
function detectNovelLanguage(text, url = '') {
  const sample = (text || '').slice(0, 6000);
  const kanaCount = (sample.match(/[\u3040-\u309F\u30A0-\u30FF]/g) || []).length;
  const cjkCount = (sample.match(/[\u4E00-\u9FFF\u3400-\u4DBF]/g) || []).length;

  // Japanese mixes Hiragana/Katakana with Kanji
  if (kanaCount >= 3 && (kanaCount / Math.max(1, kanaCount + cjkCount)) >= 0.03) {
    return 'jp';
  }
  if (kanaCount >= 10) {
    return 'jp';
  }
  // Chinese uses Hanzi without Kana
  if (cjkCount >= 10) {
    return 'zh';
  }

  try {
    const host = new URL(url).hostname;
    if (CHINESE_HOST_RE.test(host)) return 'zh';
    if (JAPANESE_HOST_RE.test(host)) return 'jp';
  } catch { }

  return 'jp';
}

function resolvePromptLanguage(text, url = '') {
  if (state.lang === 'jp' || state.lang === 'zh') return state.lang;
  return detectNovelLanguage(text, url);
}

function updateLangHint() {
  if (!dom.langHint) return;
  if (state.lang === 'jp') {
    dom.langHint.textContent = 'Đang dùng Prompt Truyện Nhật (Light Novel).';
  } else if (state.lang === 'zh') {
    dom.langHint.textContent = 'Đang dùng Prompt Truyện Trung (Hán-Việt, tiên hiệp/đô thị).';
  } else if (state.detectedLang) {
    const label = state.detectedLang === 'zh' ? 'Truyện Trung' : 'Truyện Nhật';
    dom.langHint.textContent = `Tự động: vừa nhận diện ${label}.`;
  } else {
    dom.langHint.textContent = 'Tự động chọn prompt riêng cho truyện Nhật hoặc truyện Trung.';
  }
}

// ===== CHAPTER URL & METADATA HELPERS =====
const NON_SEQUENTIAL_HOST_RE = /(69shuba|69shu|69yuedu|69xinshu|kakuyomu|jjwxc|qidian|fanqienovel|faloo|ciweimao|sfacg|biquge|xbiquge|bqg|piaotia|ptwxz|uukanshu|ranwen|17k|czbooks|ixdzs)/i;

/**
 * Parse sequential chapter number from URL when safe to increment/decrement.
 * Sites with database chapter IDs (69shuba, kakuyomu, .html IDs) rely on HTML prev/next links instead.
 */
function parseChapterInfo(url) {
  try {
    const u = new URL(url);
    const parts = u.pathname.replace(/\/$/, '').split('/').filter(Boolean);
    if (parts.length === 0) return null;

    const lastSeg = parts[parts.length - 1];

    // syosetu pattern: /nCODE/NUM/
    if (/syosetu\.com/i.test(u.hostname) && /^\d+$/.test(lastSeg)) {
      const num = parseInt(lastSeg, 10);
      if (num > 0) return { num, parts, u, type: 'syosetu', sequential: true };
    }

    if (NON_SEQUENTIAL_HOST_RE.test(u.hostname)) return null;

    if (/^\d+$/.test(lastSeg)) {
      const num = parseInt(lastSeg, 10);
      if (num > 0 && num < 100000) {
        return { num, parts, u, type: 'numeric', sequential: true };
      }
    }
  } catch { }
  return null;
}

function buildChapterUrl(info, delta) {
  if (!info || !info.sequential) return null;
  const newNum = info.num + delta;
  if (newNum < 1) return null;
  const newParts = [...info.parts];
  newParts[newParts.length - 1] = String(newNum);
  return `${info.u.origin}/${newParts.join('/')}/`;
}

function parseChineseNumber(str) {
  if (!str) return null;
  const trimmed = str.trim();
  if (/^\d+$/.test(trimmed)) return parseInt(trimmed, 10);

  const digits = { '零': 0, '〇': 0, '一': 1, '二': 2, '两': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9 };
  const units = { '十': 10, '百': 100, '千': 1000, '万': 10000 };

  let total = 0;
  let section = 0;
  let current = 0;
  let hasDigit = false;

  for (const ch of trimmed) {
    if (ch in digits) {
      current = digits[ch];
      hasDigit = true;
    } else if (ch in units) {
      const unit = units[ch];
      if (unit === 10000) {
        section = (section + current) * unit;
        total += section;
        section = 0;
      } else {
        section += (hasDigit ? current : 1) * unit;
      }
      current = 0;
      hasDigit = false;
    } else {
      return null;
    }
  }
  return total + section + current;
}

function extractChapterLabel(chapterTitle, url) {
  if (chapterTitle) {
    const zhMatch = chapterTitle.match(/第\s*([0-9〇零一二两三四五六七八九十百千万]+)\s*[章话节回卷話]/);
    if (zhMatch) {
      const num = parseChineseNumber(zhMatch[1]);
      if (num !== null && !isNaN(num)) return `Chương ${num}`;
    }
    const viEnMatch = chapterTitle.match(/(?:Chương|Chapter|Episode|Ep\.?)\s*(\d+)/i);
    if (viEnMatch) return `Chương ${viEnMatch[1]}`;
  }

  const info = parseChapterInfo(url);
  if (info?.sequential) return `Chương ${info.num}`;
  if (chapterTitle) return chapterTitle.length > 26 ? chapterTitle.slice(0, 26) + '…' : chapterTitle;
  return '';
}

function updateNavButtons(url) {
  const info = parseChapterInfo(url);
  const hasPrev = Boolean(state.prevUrl) || Boolean(info?.sequential && info.num > 1);
  const hasNext = Boolean(state.nextUrl) || Boolean(info?.sequential);

  dom.prevBtn.disabled = !hasPrev;
  dom.nextBtn.disabled = !hasNext;

  const label = state.chapterLabel || (info?.sequential ? `Chương ${info.num}` : '');
  dom.navChapterLabel.textContent = label || '—';
  dom.chapterNum.textContent = label;
}

// ===== FETCH CONTENT =====
function isChallengePage(html) {
  if (typeof html !== 'string') return false;
  return (
    html.includes('challenges.cloudflare.com') ||
    html.includes('cf-browser-verification') ||
    html.includes('cf_chl_opt') ||
    html.includes('cf-error-details') ||
    html.includes('Attention Required! | Cloudflare') ||
    html.includes('DDoS-Guard') ||
    html.includes('Enable JavaScript and cookies to continue') ||
    (/<title>\s*Just a moment\.\.\.\s*<\/title>/i.test(html) && html.length < 25000)
  );
}

/** Detect broken proxy responses (challenges, GAS auth/errors, empty body, or GBK/UTF-8 mojibake). */
function detectProxyContentError(html, parsed) {
  if (typeof html !== 'string' || html.length < 100) return 'Nội dung rỗng';
  if (isChallengePage(html)) return 'Trang web bật bảo vệ chống bot (Cloudflare)';

  if (
    html.includes('google.com/accounts') ||
    html.includes('botguard') ||
    html.includes('hiddenMultipleChoiceIdentifier') ||
    html.includes('accounts.google.com') ||
    html.includes('Service Login') ||
    html.startsWith('Error:')
  ) {
    return 'GAS chưa mở quyền "Anyone" hoặc script proxy bị lỗi';
  }

  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const titleText = titleMatch ? titleMatch[1].trim() : '';
  if (html.length < 25000 && /(Access denied|403 Forbidden|404 Not Found|502 Bad Gateway|503 Service|Verify you are human)/i.test(titleText)) {
    return `Proxy hoặc trang nguồn báo lỗi (${titleText.slice(0, 60)})`;
  }

  const text = parsed?.text || '';
  if (!text || text.length < 50) return 'Không trích được nội dung truyện';
  if (/^\s*\{[\s\S]*"(?:error|message|status)"[\s\S]*\}\s*$/i.test(text)) {
    return 'Proxy trả về JSON lỗi thay vì nội dung truyện';
  }

  const textFffd = (text.match(/\uFFFD/g) || []).length;
  const htmlFffd = (html.match(/\uFFFD/g) || []).length;
  const mojibakePair = (text.match(/锟斤拷/g) || []).length;
  if (textFffd >= 5 || (textFffd / text.length) > 0.005 || htmlFffd >= 20 || mojibakePair >= 2) {
    const count = Math.max(textFffd, htmlFffd, mojibakePair);
    return `Nội dung bị lỗi mã chữ (${count} ký tự hỏng — proxy đọc sai bảng mã GBK/UTF-8)`;
  }

  return '';
}

async function fetchAndTranslate(url) {
  url = url.trim();
  if (!url) return;

  // Validate
  try { new URL(url); } catch { toast('URL không hợp lệ', 'error'); return; }

  // Cancel any ongoing process
  state.abortCtrl?.abort();
  state.abortCtrl = new AbortController();

  state.currentUrl = url;
  state.prevUrl = null;
  state.nextUrl = null;
  state.bookTitle = '';
  state.chapterTitle = '';
  state.chapterLabel = '';
  state.rawText = '';
  state.translatedText = '';
  state.activeNovelId = getNovelIdentity(url, '');
  store.set(STORAGE.LAST_URL, url);
  dom.urlInput.value = url;
  dom.openSourceBtn.href = url;
  updateNavButtons(url);
  updateGlossaryBadge();

  // Extract initial site label from URL
  try {
    const u = new URL(url);
    dom.novelTitle.textContent = u.hostname.replace('www.', '');
  } catch { }

  // Try all proxies
  setLoading(true, 'Đang tải trang...');
  let lastErr = '';

  const defaultProxyIdx = store.get(STORAGE.DEFAULT_PROXY, 0);
  state.proxyIdx = (typeof defaultProxyIdx === 'number' && defaultProxyIdx >= 0 && defaultProxyIdx < PROXIES.length) ? defaultProxyIdx : 0;

  for (let i = 0; i < PROXIES.length; i++) {
    const idx = (state.proxyIdx + i) % PROXIES.length;
    const p = PROXIES[idx];
    dom.loadingText.textContent = `Thử proxy ${i + 1}/${PROXIES.length}: ${p.name}`;

    try {
      if (i > 0) await new Promise(r => setTimeout(r, 400)); // Delay nhỏ giữa các lần thử

      const proxyAbort = new AbortController();
      const timer = setTimeout(() => proxyAbort.abort(), 12000);

      const onAbort = () => proxyAbort.abort();
      state.abortCtrl.signal.addEventListener('abort', onAbort);

      const res = await fetch(p.build(url), { signal: proxyAbort.signal });
      clearTimeout(timer);
      state.abortCtrl.signal.removeEventListener('abort', onAbort);

      if (state.abortCtrl.signal.aborted) return;

      const html = await p.parse(res);
      if (!res.ok) {
        lastErr = isChallengePage(html)
          ? `${p.name}: Trang web chặn anti-bot / Cloudflare (HTTP ${res.status})`
          : `${p.name}: HTTP ${res.status}`;
        continue;
      }

      const preErr = detectProxyContentError(html, { text: 'placeholder'.repeat(10) });
      if (preErr && preErr !== 'Không trích được nội dung truyện') {
        lastErr = `${p.name}: ${preErr}`;
        continue;
      }

      const parsed = parseChapterHtml(html, url);
      const contentErr = detectProxyContentError(html, parsed);
      if (contentErr) {
        lastErr = `${p.name}: ${contentErr}`;
        continue;
      }

      setLoading(false);
      applyParsedChapter(parsed, url);

      toast(`Đã tải qua ${p.name}`, 'success');
      await doTranslate(parsed.text);
      return;

    } catch (e) {
      if (state.abortCtrl.signal.aborted) return;
      lastErr = `${p.name}: ${e.name === 'AbortError' ? 'Timeout' : e.message}`;
    }
  }

  // All proxies failed or returned corrupted content → stop and show error (never translate)
  setLoading(false);
  toast('Tải nội dung qua proxy bị lỗi — đã dừng, không dịch tiếp.', 'error', 5000);
  showError(
    'Lỗi tải trang qua proxy',
    `Không thể lấy được nội dung hợp lệ qua ${PROXIES.length} proxy nên đã dừng để tránh dịch sai.\nLỗi cuối: ${lastErr}\n\nMẹo: Nếu trang chặn bot hoặc bị proxy làm hỏng mã chữ GBK (như 69shuba), hãy mở trang gốc trên trình duyệt, copy toàn bộ chữ (hoặc mã nguồn HTML) và chọn "Nhập nội dung thủ công".`,
    url
  );
}

function renderOnlineChapterHeader() {
  const url = state.currentUrl;
  let host = '';
  try {
    if (url && url !== DEFAULT_URL && !url.startsWith('offline://')) {
      host = new URL(url).hostname;
    }
  } catch { }

  if (state.bookTitle) {
    dom.novelTitle.textContent = state.bookTitle;
  } else if (host) {
    dom.novelTitle.textContent = host.replace(/^www\./, '');
  } else {
    dom.novelTitle.textContent = 'Chưa chọn truyện';
  }

  updateNavButtons(url);

  const isManual = !url || url === DEFAULT_URL;
  const headerSub = [host, state.bookTitle].filter(Boolean).join(' • ') || (isManual ? 'Nhập thủ công' : 'Truyện Online');
  const headerTitle = state.chapterTitle || state.chapterLabel || (isManual ? 'Nội dung dán' : 'Nội dung truyện');
  dom.chapterHeader.innerHTML = `
    <div>${escHtml(headerSub)}</div>
    <h1>${escHtml(headerTitle)}</h1>
  `;
}

function getScrollRatio() {
  const el = dom.readerArea;
  if (!el) return 0;
  const maxScroll = el.scrollHeight - el.clientHeight;
  if (maxScroll <= 0) return 0;
  return Math.max(0, Math.min(1, el.scrollTop / maxScroll));
}

function restoreScrollRatio(ratio) {
  if (!dom.readerArea) return;
  const r = Number(ratio) || 0;
  if (r <= 0) {
    dom.readerArea.scrollTop = 0;
    return;
  }
  const apply = () => {
    const maxScroll = dom.readerArea.scrollHeight - dom.readerArea.clientHeight;
    dom.readerArea.scrollTop = maxScroll > 0 ? Math.round(r * maxScroll) : 0;
  };
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => {
      apply();
      setTimeout(apply, 40);
    });
  } else {
    apply();
  }
}

function saveOnlineSession(overrideScrollRatio = null) {
  if (!state.translatedText && !state.rawText) return;
  const ratio = overrideScrollRatio !== null ? overrideScrollRatio : getScrollRatio();
  store.set(STORAGE.LAST_ONLINE_SESSION, {
    url: state.currentUrl,
    prevUrl: state.prevUrl,
    nextUrl: state.nextUrl,
    bookTitle: state.bookTitle,
    chapterTitle: state.chapterTitle,
    chapterLabel: state.chapterLabel,
    rawText: state.rawText,
    translatedText: state.translatedText,
    detectedLang: state.detectedLang,
    activeNovelId: state.activeNovelId,
    scrollRatio: ratio,
    updatedAt: Date.now(),
  });
}

function saveLibrarySession(overrideScrollRatio = null) {
  if (!state.selectedNovel) {
    store.set(STORAGE.LAST_LIB_SESSION, null);
    return;
  }
  const ratio = overrideScrollRatio !== null
    ? overrideScrollRatio
    : (state.selectedChapter ? getScrollRatio() : 0);
  store.set(STORAGE.LAST_LIB_SESSION, {
    novelId: state.selectedNovel.id,
    chapterNum: state.selectedChapter ? state.selectedChapter.num : null,
    scrollRatio: ratio,
    updatedAt: Date.now(),
  });
}

function restoreOnlineSession(session) {
  if (!session || typeof session !== 'object') return false;
  if (!session.translatedText && !session.rawText) return false;

  state.currentUrl = session.url || store.get(STORAGE.LAST_URL, DEFAULT_URL);
  state.prevUrl = session.prevUrl || null;
  state.nextUrl = session.nextUrl || null;
  state.bookTitle = session.bookTitle || '';
  state.chapterTitle = session.chapterTitle || '';
  state.chapterLabel = session.chapterLabel || '';
  state.rawText = session.rawText || '';
  state.translatedText = session.translatedText || '';
  state.detectedLang = session.detectedLang || null;
  state.activeNovelId = session.activeNovelId || getNovelIdentity(state.currentUrl, state.bookTitle);

  if (dom.urlInput) dom.urlInput.value = state.currentUrl;
  if (dom.openSourceBtn) dom.openSourceBtn.href = state.currentUrl;
  updateLangHint();
  updateGlossaryBadge();
  renderOnlineChapterHeader();

  if (state.translatedText) {
    showTranslation(state.translatedText, state.detectedLang || 'jp', {
      scrollRatio: session.scrollRatio || 0,
    });
  } else {
    hideAll();
    dom.translationContent.style.display = 'block';
    dom.chapterBody.innerHTML = '<p>Nội dung gốc đã được lưu lại. Nhấn nút <strong>Dịch</strong> để dịch lại chương này.</p>';
    dom.chapterEnd.style.display = 'none';
  }
  return true;
}

function applyParsedChapter(parsed, url) {
  state.rawText = parsed.text;
  state.translatedText = '';
  state.prevUrl = parsed.nav.prevUrl;
  state.nextUrl = parsed.nav.nextUrl;
  state.bookTitle = parsed.meta.bookTitle;
  state.chapterTitle = parsed.meta.chapterTitle;
  state.chapterLabel = parsed.meta.chapterLabel;

  state.activeNovelId = getNovelIdentity(url, state.bookTitle);
  ensureNovelMemory(state.activeNovelId, state.bookTitle);
  saveNovelMemories();
  updateGlossaryBadge();
  renderOnlineChapterHeader();
}

function extractScriptStringField(scriptText, key) {
  if (!scriptText) return '';
  const m = scriptText.match(new RegExp(`\\b${key}\\s*[:=]\\s*(['"])((?:\\\\.|(?!\\1).)*)\\1`));
  return m ? m[2].replace(/\\(['"\\/])/g, '$1').trim() : '';
}

function normalizePathKey(href) {
  try {
    const u = new URL(href);
    return u.origin + u.pathname.replace(/\.(html?|php|aspx?)$/i, '').replace(/\/+$/, '');
  } catch {
    return '';
  }
}

function extractMeta(doc, scriptContent, url) {
  const bookTitle = (
    extractScriptStringField(scriptContent, 'articlename') ||
    doc.querySelector('meta[property="og:novel:book_name"]')?.getAttribute('content')?.trim() ||
    doc.querySelector('.p-novel__series a, .novel_title a, #workTitle a, .widget-workInfo-title, .bread a[href*="/book/"], .con_top a[href*="/book/"]')?.textContent?.trim() ||
    ''
  );

  const chapterTitle = (
    doc.querySelector('.p-novel__title, .novel_subtitle, .widget-episodeTitle, .txtnav h1, .bookname h1, .read_title h1, h1.novel-title, h1.ep-title, .episode-title, h1.title')?.textContent?.trim() ||
    extractScriptStringField(scriptContent, 'chaptername') ||
    doc.querySelector('h1')?.textContent?.trim() ||
    doc.title?.trim() ||
    ''
  );

  const chapterLabel = extractChapterLabel(chapterTitle, url);
  return { bookTitle, chapterTitle, chapterLabel };
}

function extractNavLinks(doc, scriptContent, url) {
  let baseUrl = '';
  try {
    const u = new URL(url);
    if (/^https?:$/i.test(u.protocol) && u.href !== DEFAULT_URL) baseUrl = u.href;
  } catch { }

  if (!baseUrl) {
    const siteFromScript = extractScriptStringField(scriptContent, 'site');
    const canonical = doc.querySelector('link[rel="canonical"]')?.getAttribute('href');
    const breadFirst = doc.querySelector('.bread a[href^="http"], .page1 a[href^="http"]')?.getAttribute('href');
    baseUrl = siteFromScript || canonical || breadFirst || '';
  }

  const resolveHttpUrl = rawHref => {
    if (!rawHref) return null;
    const trimmed = rawHref.trim();
    if (!trimmed || trimmed === '#' || /^javascript:/i.test(trimmed)) return null;
    try {
      const resolved = baseUrl ? new URL(trimmed, baseUrl) : new URL(trimmed);
      if (!/^https?:$/i.test(resolved.protocol)) return null;
      return resolved.href;
    } catch {
      return null;
    }
  };

  // Collect index/TOC URLs so we don't treat "Back to TOC" on chapter 1 as a chapter link
  const tocKeys = new Set();
  if (baseUrl) tocKeys.add(normalizePathKey(baseUrl));

  const indexPage = resolveHttpUrl(extractScriptStringField(scriptContent, 'index_page'));
  if (indexPage) tocKeys.add(normalizePathKey(indexPage));

  const links = Array.from(doc.querySelectorAll('a[href]'));
  for (const a of links) {
    const txt = a.textContent.replace(/\s+/g, ' ').trim();
    const titleAttr = a.getAttribute('title') || '';
    if (/^(目录|目録|目次|章节目录|返回目录|书页|首页|作品情報|トップ)$/i.test(txt) || /章节列表|目录/i.test(titleAttr)) {
      const resolved = resolveHttpUrl(a.getAttribute('href'));
      if (resolved) tocKeys.add(normalizePathKey(resolved));
    }
  }

  const isChapterNavUrl = candidate => {
    const resolved = resolveHttpUrl(candidate);
    if (!resolved) return null;
    const key = normalizePathKey(resolved);
    if (!key || tocKeys.has(key)) return null;

    // On 69shuba/69shu, a chapter URL under /txt/ never links to /book/ as next/prev chapter
    try {
      const candU = new URL(resolved);
      if (baseUrl) {
        const baseU = new URL(baseUrl);
        if (/\/txt\//i.test(baseU.pathname) && /\/book\/\d+/i.test(candU.pathname) && !/\/txt\//i.test(candU.pathname)) {
          return null;
        }
      }
    } catch { }

    return resolved;
  };

  const findLinkByText = re => {
    for (const a of links) {
      const txt = a.textContent.replace(/\s+/g, ' ').trim();
      if (re.test(txt)) {
        const valid = isChapterNavUrl(a.getAttribute('href'));
        if (valid) return valid;
      }
    }
    return null;
  };

  const prevUrl = (
    isChapterNavUrl(extractScriptStringField(scriptContent, 'preview_page')) ||
    isChapterNavUrl(extractScriptStringField(scriptContent, 'prev_page')) ||
    isChapterNavUrl(extractScriptStringField(scriptContent, 'prevpage')) ||
    isChapterNavUrl(extractScriptStringField(scriptContent, 'prev_url')) ||
    isChapterNavUrl(extractScriptStringField(scriptContent, 'PrePage')) ||
    isChapterNavUrl(doc.querySelector('link[rel="prev"]')?.getAttribute('href')) ||
    isChapterNavUrl(doc.querySelector('a[rel="prev"], a#prev_url, a#pb_prev, a.prev, .c-pager__item--prev')?.getAttribute('href')) ||
    findLinkByText(/^(上一章|上一节|上一话|上一回|上一页|前へ|前の話|前のエピソード|前のページ|<<\s*前へ|‹\s*前へ)$/i) ||
    findLinkByText(/(上一章|前の話|前のエピソード)/i)
  );

  const prefetchHref = doc.querySelector('link[rel="prefetch"]')?.getAttribute('href');
  const nextUrl = (
    isChapterNavUrl(extractScriptStringField(scriptContent, 'next_page')) ||
    isChapterNavUrl(extractScriptStringField(scriptContent, 'nextpage')) ||
    isChapterNavUrl(extractScriptStringField(scriptContent, 'next_url')) ||
    isChapterNavUrl(extractScriptStringField(scriptContent, 'NextPage')) ||
    isChapterNavUrl(doc.querySelector('link[rel="next"]')?.getAttribute('href')) ||
    isChapterNavUrl(doc.querySelector('a[rel="next"], a#next_url, a#pb_next, a.next, .c-pager__item--next, #contentMain-readNextEpisode')?.getAttribute('href')) ||
    findLinkByText(/^(下一章|下一节|下一话|下一回|下一页|次へ|次の話|次のエピソード|次のページ|次へ\s*>>|次へ\s*›)$/i) ||
    findLinkByText(/(下一章|次の話|次のエピソード)/i) ||
    (prefetchHref && !/\.(css|js|ico|png|jpg|webp)(\?|$)/i.test(prefetchHref) ? isChapterNavUrl(prefetchHref) : null)
  );

  return { prevUrl, nextUrl };
}

function extractElementText(el) {
  const clone = el.cloneNode(true);
  clone.querySelectorAll('br').forEach(br => br.replaceWith('\n'));
  clone.querySelectorAll('p, div, h1, h2, h3, h4, h5, h6, li, blockquote').forEach(block => {
    block.prepend('\n');
    block.append('\n');
  });
  return cleanText(clone.textContent || '');
}

function extractTextFromDoc(doc) {
  // Remove noise (JP & CN novel sites)
  [
    'script', 'style', 'nav', 'header', 'footer', 'noscript',
    '.c-ad', '.c-pager', '.c-menu', '.c-announce', '[class*="adsbygoogle"]', '#google_ads', 'ins.adsbygoogle',
    '.yueduad1', '.bottom-ad', '.bottom-ad2', '#txtright', '.txtinfo', '.contentadv',
    '.tools', '.page1', '.bread', '.mytitle', '.setbox', '#pageheadermenu',
    '#pagefootermenu', '#baocuo', '#tuijian', '.txtnav > h1', '.bookname',
    '.bottem1', '.bottem2', '.page_chapter', '.section-opt', '.read-ad',
  ].forEach(s => doc.querySelectorAll(s).forEach(el => el.remove()));

  const specificSelectors = [
    // Japanese sites
    '.p-novel__text:not(.p-novel__text--preface)',
    '.p-novel__body',
    '#novel_honbun',
    '.novel_view',
    '.widget-episodeBody',
    'section.episode-body',
    '.novel_text',
    // Chinese sites (69shuba, biquge, qidian, jjwxc, zongheng, etc.)
    '.txtnav',
    '#chaptercontent',
    '#content',
    '.read-content',
    '.j_readContent',
    '#ChapterBody',
    '#BookText',
    '.booktext',
    '.showtxt',
    '#htmlContent',
    '.noveltext',
    '.chapter-content',
    '#chapter-content',
    '#txt',
  ];

  for (const s of specificSelectors) {
    const el = doc.querySelector(s);
    if (el && el.textContent.trim().length > 20) {
      return extractElementText(el);
    }
  }

  const genericSelectors = [
    '.entry-content',
    'article',
    'main',
    '[role="main"]',
    '.content',
  ];

  for (const s of genericSelectors) {
    const el = doc.querySelector(s);
    if (el && el.textContent.trim().length > 100) {
      return extractElementText(el);
    }
  }

  return doc.body ? extractElementText(doc.body) : '';
}

function parseChapterHtml(html, url = '') {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const scriptContent = Array.from(doc.querySelectorAll('script'))
    .map(s => s.textContent || '')
    .join('\n');

  const meta = extractMeta(doc, scriptContent, url);
  const nav = extractNavLinks(doc, scriptContent, url);
  const text = extractTextFromDoc(doc);

  return { text, meta, nav };
}

function extractText(html, url) {
  return parseChapterHtml(html, url).text;
}

function extractTitle(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const scriptContent = Array.from(doc.querySelectorAll('script'))
    .map(s => s.textContent || '')
    .join('\n');
  return extractMeta(doc, scriptContent, '').chapterTitle;
}

function cleanText(raw) {
  return raw
    .split('\n')
    .map(l => l.trim())
    .filter(l => l.length > 0)
    .filter(l => !/^(広告|Cookie|Copyright|©|All Rights Reserved|ログイン|ブックマーク)/i.test(l))
    .filter(l => !/^(\(?（?本章完\)?）?|请记住本书首发域名|天才一秒记住|手机版阅读网址|最新网址|本章未完，请点击下一页继续阅读|小提示：按回车\[Enter\]键返回书目)/i.test(l))
    .join('\n\n');
}

// ===== MANUAL INPUT =====
function showManual(url, reason) {
  hideAll();
  dom.manualArea.style.display = 'flex';
  dom.manualReason.textContent = reason || 'Tất cả proxy đều bị chặn';
  dom.manualLink.href = url;
  dom.manualLink.textContent = 'Mở ' + url.slice(0, 50) + '...';
  dom.manualPasteArea.value = '';
  dom.manualPasteArea.focus();
}

// ===== NOVEL MEMORY, GLOSSARY & CONTEXT =====
function getNovelIdentity(url = '', bookTitle = '') {
  try {
    if (url && url !== DEFAULT_URL && !url.startsWith('offline://')) {
      const u = new URL(url);
      const host = u.hostname.replace(/^www\./i, '').toLowerCase();
      const parts = u.pathname.replace(/\/$/, '').split('/').filter(Boolean);

      if (/syosetu\.com$/i.test(host) && parts[0]) {
        return `url:syosetu:${parts[0]}`;
      }
      if (/kakuyomu\.jp$/i.test(host) && parts[0] === 'works' && parts[1]) {
        return `url:kakuyomu:${parts[1]}`;
      }
      if (/(69shuba|69shu|69yuedu|69xinshu)/i.test(host) && (parts[0] === 'txt' || parts[0] === 'book') && parts[1]) {
        return `url:69shuba:${parts[1]}`;
      }
      if (parts.length >= 2) {
        return `url:${host}:${parts.slice(0, -1).join('/')}`;
      }
      if (parts.length === 1) {
        return `url:${host}:${parts[0]}`;
      }
      return `url:${host}`;
    }
  } catch { }

  if (bookTitle && bookTitle.trim()) {
    return `book:${bookTitle.trim().toLowerCase()}`;
  }
  if (state.manualNovelId && state.novelMemories[state.manualNovelId]) {
    return state.manualNovelId;
  }
  return 'manual:default';
}

function defaultNovelTitleForId(id) {
  if (id === 'manual:default') return 'Nhập thủ công (Mặc định)';
  if (id.startsWith('book:')) return id.slice(5);
  if (id.startsWith('url:')) return id.slice(4);
  return 'Truyện mới';
}

function ensureNovelMemory(id, fallbackTitle = '') {
  if (!id) id = 'manual:default';
  let mem = state.novelMemories[id];
  if (!mem) {
    mem = {
      id,
      title: fallbackTitle?.trim() || defaultNovelTitleForId(id),
      characters: [],
      customRules: '',
      latestContext: '',
      prevContext: '',
      lastTranslatedChapterKey: '',
      prevChapterKey: '',
      lastChapterLabel: '',
      updatedAt: Date.now(),
    };
    state.novelMemories[id] = mem;
  } else if (fallbackTitle && fallbackTitle.trim()) {
    const cleanFallback = fallbackTitle.trim();
    if (!mem.title || mem.title === defaultNovelTitleForId(id) || mem.title.startsWith('Truyện mới')) {
      mem.title = cleanFallback;
    }
  }
  if (!Array.isArray(mem.characters)) mem.characters = [];
  return mem;
}

function saveNovelMemories() {
  // Keep at most 40 novels in storage (prune oldest non-active)
  const keys = Object.keys(state.novelMemories);
  if (keys.length > 40) {
    keys
      .filter(k => k !== state.activeNovelId && k !== 'manual:default')
      .sort((a, b) => (state.novelMemories[a]?.updatedAt || 0) - (state.novelMemories[b]?.updatedAt || 0))
      .slice(0, keys.length - 40)
      .forEach(k => delete state.novelMemories[k]);
  }
  store.set(STORAGE.NOVEL_MEMORIES, state.novelMemories);
}

function getActiveNovelId() {
  return state.activeNovelId || getNovelIdentity(state.currentUrl, state.bookTitle);
}

function updateGlossaryBadge() {
  const id = getActiveNovelId();
  const count = state.novelMemories[id]?.characters?.length || 0;
  if (dom.glossaryBadge) {
    dom.glossaryBadge.textContent = count > 99 ? '99+' : String(count);
    dom.glossaryBadge.style.display = count > 0 ? 'block' : 'none';
  }
  if (dom.sidebarGlossaryBtn) {
    dom.sidebarGlossaryBtn.textContent = count > 0
      ? `👥 Hồ sơ nhân vật & xưng hô (${count})`
      : '👥 Hồ sơ nhân vật & xưng hô';
  }
}

function normalizeGender(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (/^(nam|male|m|man|boy|男)$/.test(s)) return 'Nam';
  if (/^(nữ|nu|female|f|woman|girl|女)$/.test(s)) return 'Nữ';
  if (/^(khác|khac|other|neutral|non-binary|nb)$/.test(s)) return 'Khác';
  return 'Không rõ';
}

function extractTranslationAndGlossary(rawText) {
  const startMarker = '===GLOSSARY_UPDATE===';
  const idx = rawText.indexOf(startMarker);
  if (idx === -1) {
    return { translation: rawText.trim(), updates: [] };
  }

  const translation = rawText.slice(0, idx).replace(/\n?[-*_]{3,}\s*$/g, '').trim();
  let tail = rawText.slice(idx + startMarker.length);
  const endIdx = tail.indexOf('===END_GLOSSARY===');
  if (endIdx !== -1) tail = tail.slice(0, endIdx);
  tail = tail.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

  let updates = [];
  try {
    const parsed = JSON.parse(tail);
    if (Array.isArray(parsed)) updates = parsed;
  } catch {
    const arrMatch = tail.match(/\[[\s\S]*\]/);
    if (arrMatch) {
      try {
        const parsed = JSON.parse(arrMatch[0]);
        if (Array.isArray(parsed)) updates = parsed;
      } catch { }
    }
  }
  return { translation, updates };
}

function mergeRelationsText(existingRel, newRel) {
  const a = String(existingRel || '').trim();
  const b = String(newRel || '').trim();
  if (!b) return a;
  if (!a) return b;
  if (a.toLowerCase().includes(b.toLowerCase())) return a;
  if (b.toLowerCase().includes(a.toLowerCase())) return b;
  const merged = `${a}; ${b}`;
  return merged.length > 180 ? merged.slice(0, 177) + '...' : merged;
}

function mergeGlossaryUpdates(mem, updates) {
  if (!Array.isArray(updates) || updates.length === 0) return 0;
  let changed = 0;

  for (const item of updates) {
    if (!item || typeof item !== 'object') continue;
    const orig = String(item.orig || '').trim();
    const name = String(item.name || '').trim();
    if (!orig && !name) continue;

    const gender = normalizeGender(item.gender);
    const pronoun3 = String(item.pronoun3 || '').trim();
    const role = String(item.role || '').trim();
    const relations = String(item.relations || '').trim();

    const existing = mem.characters.find(c =>
      (orig && c.orig && c.orig.toLowerCase() === orig.toLowerCase()) ||
      (name && c.name && c.name.toLowerCase() === name.toLowerCase())
    );

    if (existing) {
      if (existing.locked) {
        // Preserve user-locked fields; only add relation info if empty
        if (!existing.relations && relations) {
          existing.relations = relations;
          changed++;
        }
        continue;
      }
      if (!existing.orig && orig) { existing.orig = orig; changed++; }
      if (!existing.name && name) { existing.name = name; changed++; }
      // Never flip an already known Nam/Nữ gender automatically
      if ((!existing.gender || existing.gender === 'Không rõ') && gender !== 'Không rõ') {
        existing.gender = gender;
        changed++;
      }
      if (!existing.pronoun3 && pronoun3) { existing.pronoun3 = pronoun3; changed++; }
      if (!existing.role && role) { existing.role = role; changed++; }
      const mergedRel = mergeRelationsText(existing.relations, relations);
      if (mergedRel !== existing.relations) {
        existing.relations = mergedRel;
        changed++;
      }
    } else {
      mem.characters.push({
        orig,
        name: name || orig,
        gender,
        pronoun3,
        role,
        relations,
        locked: false,
      });
      changed++;
    }
  }

  // Keep locked entries + up to 80 total entries
  if (mem.characters.length > 80) {
    const locked = mem.characters.filter(c => c.locked);
    const unlocked = mem.characters.filter(c => !c.locked);
    mem.characters = [...locked, ...unlocked.slice(-(80 - locked.length))].slice(0, 80);
  }
  mem.updatedAt = Date.now();
  return changed;
}

function splitOversizedSentences(line, limit) {
  const parts = line.match(/[^。！？!?.]*[。！？!?.]+[”"」』）\)]*\s*|.+$/g);
  if (!parts || parts.length <= 1) {
    const slices = [];
    for (let i = 0; i < line.length; i += limit) {
      slices.push(line.slice(i, i + limit));
    }
    return slices;
  }
  const merged = [];
  let cur = '';
  for (const seg of parts) {
    if (seg.length > limit) {
      if (cur.trim()) { merged.push(cur.trim()); cur = ''; }
      for (let i = 0; i < seg.length; i += limit) merged.push(seg.slice(i, i + limit));
      continue;
    }
    if (cur && (cur.length + seg.length) > limit) {
      merged.push(cur.trim());
      cur = seg;
    } else {
      cur += seg;
    }
  }
  if (cur.trim()) merged.push(cur.trim());
  return merged;
}

function splitOversizedUnit(unit, limit) {
  const lines = unit.split(/\n+/).map(l => l.trim()).filter(Boolean);
  if (lines.length > 1) {
    const out = [];
    for (const line of lines) {
      if (line.length <= limit) out.push(line);
      else out.push(...splitOversizedSentences(line, limit));
    }
    return out;
  }
  return splitOversizedSentences(unit, limit);
}

function packUnitsBalanced(units, separator, targetSize, hardMax) {
  const totalLen = units.reduce((sum, u, i) => sum + u.length + (i > 0 ? separator.length : 0), 0);
  let remainingChunks = Math.max(2, Math.ceil(totalLen / targetSize));
  let remainingLen = totalLen;

  const chunks = [];
  let current = [];
  let curLen = 0;

  for (const unit of units) {
    const sepLen = current.length ? separator.length : 0;
    const withUnitLen = curLen + sepLen + unit.length;
    const avgTarget = remainingLen / remainingChunks;

    const shouldFlush = current.length > 0 && (
      withUnitLen > hardMax ||
      (remainingChunks > 1 && curLen >= avgTarget * 0.72 && Math.abs(curLen - avgTarget) <= Math.abs(withUnitLen - avgTarget))
    );

    if (shouldFlush) {
      chunks.push(current.join(separator));
      remainingLen = Math.max(0, remainingLen - curLen - separator.length);
      remainingChunks = Math.max(1, remainingChunks - 1);
      current = [unit];
      curLen = unit.length;
    } else {
      current.push(unit);
      curLen = withUnitLen;
    }
  }

  if (current.length) chunks.push(current.join(separator));
  return chunks;
}

/** Split long chapters at paragraph or sentence boundaries into balanced chunks for higher accuracy. */
function splitChapterIntoChunks(text, triggerChars = CHUNK_TRIGGER_CHARS, targetChars = CHUNK_TARGET_CHARS) {
  const normalized = String(text || '').replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];
  if (normalized.length <= triggerChars) return [normalized];

  const hardMax = Math.max(triggerChars, Math.round(targetChars * 1.35));
  const rawParas = normalized.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
  const units = [];
  for (const p of rawParas) {
    if (p.length <= hardMax) {
      units.push(p);
    } else {
      units.push(...splitOversizedUnit(p, hardMax));
    }
  }
  if (units.length <= 1) return units;
  return packUnitsBalanced(units, '\n\n', targetChars, hardMax);
}

function extractTailContext(cleanedText, maxChars = 420) {
  if (!cleanedText) return '';
  const trimmed = cleanedText.trim();
  if (trimmed.length <= maxChars) return trimmed;
  const slice = trimmed.slice(-maxChars);
  const paraBreak = slice.indexOf('\n\n');
  if (paraBreak > 0 && paraBreak < maxChars * 0.5) {
    return slice.slice(paraBreak + 2).trim();
  }
  const lineBreak = slice.indexOf('\n');
  if (lineBreak > 0 && lineBreak < maxChars * 0.5) {
    return slice.slice(lineBreak + 1).trim();
  }
  return slice.trim();
}

function getCurrentChapterKey() {
  if (state.currentUrl && state.currentUrl !== DEFAULT_URL && !state.currentUrl.startsWith('offline://')) {
    return state.currentUrl;
  }
  return state.chapterTitle || state.chapterLabel || `manual:${(state.rawText || '').slice(0, 48)}`;
}

function buildTranslateUserPrompt(text, mem, styleKey, autoGlossary, chapterKey, options = {}) {
  const sections = [];

  const styleDesc = STYLE_PRESETS[styleKey] || '';
  if (styleDesc) {
    sections.push(`[STYLE OVERRIDE]\n${styleDesc}`);
  }

  const glossaryLines = [];
  if (mem?.customRules && mem.customRules.trim()) {
    glossaryLines.push(`Custom rules: ${mem.customRules.trim()}`);
  }
  if (mem?.characters && mem.characters.length > 0) {
    const lockedFirst = [
      ...mem.characters.filter(c => c.locked),
      ...mem.characters.filter(c => !c.locked),
    ].slice(0, 60);

    for (const c of lockedFirst) {
      const label = c.orig && c.name && c.orig !== c.name ? `${c.orig} → ${c.name}` : (c.name || c.orig);
      const parts = [`- ${label}`, `Giới tính: ${c.gender || 'Không rõ'}`];
      if (c.pronoun3) parts.push(`Ngôi 3: ${c.pronoun3}`);
      if (c.role) parts.push(`Vai trò: ${c.role}`);
      if (c.relations) parts.push(`Xưng hô: ${c.relations}`);
      glossaryLines.push(parts.join(' | '));
    }
  }

  if (glossaryLines.length > 0) {
    sections.push(`[STORY GLOSSARY (highest priority — follow strictly if present)]\n${glossaryLines.join('\n')}`);
  }

  // When re-translating the same chapter, use the context from BEFORE this chapter unless overridden by prior chunk tail
  const hasContextOverride = typeof options.contextOverride === 'string';
  const contextToSend = hasContextOverride
    ? options.contextOverride
    : ((chapterKey && chapterKey === mem?.lastTranslatedChapterKey)
      ? mem.prevContext
      : mem?.latestContext);

  if (contextToSend && contextToSend.trim()) {
    sections.push(`[PREVIOUS CHAPTER CONTEXT (reference ONLY — DO NOT translate, DO NOT backfill omitted subjects)]\n${contextToSend.trim()}`);
  }

  if (options.chunkTotal > 1) {
    sections.push(
      `[PHẦN ${options.chunkIndex}/${options.chunkTotal} CỦA CHƯƠNG]\n` +
      `Đây là phần ${options.chunkIndex}/${options.chunkTotal} của cùng một chương dài. Chỉ dịch trọn vẹn [NỘI DUNG CHƯƠNG CẦN DỊCH], không dịch lại [PREVIOUS CHAPTER CONTEXT], và giữ thống nhất tên riêng cùng xưng hô với các phần trước.`
    );
  }

  sections.push(`[NỘI DUNG CHƯƠNG CẦN DỊCH]\n${text}`);

  if (autoGlossary) {
    sections.push(
      `[YÊU CẦU CẬP NHẬT HỒ SƠ NHÂN VẬT]\n` +
      `Sau khi dịch xong toàn bộ chương trên, xuống dòng và thêm đúng khối sau ở cuối cùng để cập nhật tối đa 12 nhân vật quan trọng xuất hiện trong chương này (ưu tiên nhân vật mới hoặc cặp xưng hô mới phát sinh; giữ nguyên giới tính đã có trong STORY GLOSSARY):\n` +
      `===GLOSSARY_UPDATE===\n` +
      `[{"orig":"tên gốc","name":"tên dịch","gender":"Nam|Nữ|Khác|Không rõ","pronoun3":"hắn/y/nàng/cậu/cô","role":"vai trò ngắn","relations":"xưng hô với nhân vật khác"}]\n` +
      `===END_GLOSSARY===`
    );
  }

  return sections.join('\n\n');
}

// ===== API KEYS & BACKUP HELPERS =====
function parseApiKeysInput(raw) {
  return [...new Set(
    String(raw || '')
      .split(/[\n,;\s]+/)
      .map(s => s.trim())
      .filter(Boolean)
  )];
}

function maskApiKey(key) {
  if (!key) return '';
  if (key.length <= 12) return key.slice(0, 4) + '••••' + key.slice(-2);
  return key.slice(0, 8) + '••••' + key.slice(-4);
}

function loadApiKeysFromStore() {
  const savedKeys = store.get(STORAGE.API_KEYS, null);
  if (Array.isArray(savedKeys) && savedKeys.length > 0) {
    state.apiKeys = [...new Set(savedKeys.map(k => String(k).trim()).filter(Boolean))];
  } else {
    const legacy = String(store.get(STORAGE.API_KEY, '') || '').trim();
    state.apiKeys = legacy ? [legacy] : [];
    if (legacy) store.set(STORAGE.API_KEYS, state.apiKeys);
  }
  state.keySlots = state.apiKeys.length ? [...state.apiKeys] : [''];
  const savedIdx = store.get(STORAGE.KEY_INDEX, 0);
  state.keyIndex = (typeof savedIdx === 'number' && savedIdx >= 0 && state.apiKeys.length > 0)
    ? savedIdx % state.apiKeys.length
    : 0;
  state.apiKey = state.apiKeys[state.keyIndex] || state.apiKeys[0] || '';
}

function saveApiKeysToStore(reRender = true) {
  if (state.apiKeys.length === 0) {
    state.keyIndex = 0;
    state.apiKey = '';
  } else {
    state.keyIndex = ((state.keyIndex % state.apiKeys.length) + state.apiKeys.length) % state.apiKeys.length;
    state.apiKey = state.apiKeys[state.keyIndex];
  }
  store.set(STORAGE.API_KEYS, state.apiKeys);
  store.set(STORAGE.API_KEY, state.apiKeys[0] || '');
  store.set(STORAGE.KEY_INDEX, state.keyIndex);
  if (reRender) renderApiKeys();
  else updateKeySlotBadges();
}

function syncKeysFromInputs(save = true) {
  if (dom.apiKeysList && dom.apiKeysList.children.length > 0) {
    const inputs = Array.from(dom.apiKeysList.querySelectorAll('.key-slot-input'));
    if (inputs.length > 0) {
      state.keySlots = inputs.map(inp => inp.value.trim());
    }
  }

  const prevActiveKey = state.apiKey;
  state.apiKeys = [...new Set(state.keySlots.map(s => s.trim()).filter(Boolean))];
  if (prevActiveKey && state.apiKeys.includes(prevActiveKey)) {
    state.keyIndex = state.apiKeys.indexOf(prevActiveKey);
  } else if (state.keyIndex >= state.apiKeys.length) {
    state.keyIndex = 0;
  }

  if (save) {
    saveApiKeysToStore(false);
  } else {
    updateKeySlotBadges();
  }
}

function updateKeySlotBadges() {
  if (dom.apiKeyCount) dom.apiKeyCount.textContent = String(state.apiKeys.length);
  if (!dom.apiKeysList) return;

  const cards = Array.from(dom.apiKeysList.children);
  if (cards.length !== state.keySlots.length) {
    renderApiKeys();
    return;
  }

  const activeKey = state.apiKeys.length > 0
    ? state.apiKeys[((state.keyIndex % state.apiKeys.length) + state.apiKeys.length) % state.apiKeys.length]
    : '';

  cards.forEach((card, idx) => {
    const input = card.querySelector('.key-slot-input');
    const val = (input?.value || '').trim();
    const status = card.querySelector('.key-status');
    const isActive = Boolean(val && val === activeKey);

    card.classList.toggle('active', isActive);
    if (!status) return;

    status.className = 'key-status';
    if (!val) {
      status.textContent = 'Trống';
    } else if (state.keyStatus[val] === 'limited') {
      status.classList.add('limited');
      status.textContent = '429 Quota';
    } else if (state.keyStatus[val] === 'error') {
      status.classList.add('error');
      status.textContent = 'Lỗi key';
    } else if (isActive) {
      status.classList.add('active');
      status.textContent = state.keyRotation === 'round_robin' ? 'Kế tiếp' : 'Đang dùng';
    } else {
      status.textContent = 'Sẵn sàng';
    }
  });
}

function renderApiKeys() {
  if (dom.apiKeyCount) dom.apiKeyCount.textContent = String(state.apiKeys.length);
  if (!dom.apiKeysList) return;

  if (!Array.isArray(state.keySlots) || state.keySlots.length === 0) {
    state.keySlots = state.apiKeys.length ? [...state.apiKeys] : [''];
  }

  dom.apiKeysList.innerHTML = '';

  state.keySlots.forEach((slotVal, idx) => {
    const card = document.createElement('div');
    card.className = 'key-slot-card';

    const top = document.createElement('div');
    top.className = 'key-slot-top';

    const pickBtn = document.createElement('button');
    pickBtn.type = 'button';
    pickBtn.className = 'key-slot-pick';
    pickBtn.title = 'Nhấn để chọn key này làm key đang dùng';

    const labelSpan = document.createElement('span');
    labelSpan.textContent = `Key #${idx + 1}`;

    const status = document.createElement('span');
    status.className = 'key-status';

    pickBtn.append(labelSpan, status);

    const actions = document.createElement('div');
    actions.className = 'key-slot-actions';

    const eyeBtn = document.createElement('button');
    eyeBtn.type = 'button';
    eyeBtn.className = 'key-eye-btn';
    eyeBtn.title = 'Hiện / ẩn key';
    eyeBtn.textContent = '👁️';

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'bm-del';
    delBtn.title = 'Xóa ô key này';
    delBtn.textContent = '✕';

    const input = document.createElement('input');
    input.type = 'password';
    input.className = 'input-field key-slot-input';
    input.placeholder = `Nhập Gemini API Key #${idx + 1}...`;
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.value = slotVal;

    let prevVal = slotVal.trim();
    input.addEventListener('input', () => {
      const nextVal = input.value.trim();
      if (prevVal && prevVal !== nextVal) delete state.keyStatus[prevVal];
      delete state.keyStatus[nextVal];
      prevVal = nextVal;
      syncKeysFromInputs(true);
    });
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        dom.saveApiKey?.click();
      }
    });

    pickBtn.addEventListener('click', () => {
      syncKeysFromInputs(false);
      const val = input.value.trim();
      if (!val) {
        toast('Ô này chưa có key', 'warning');
        input.focus();
        return;
      }
      const pos = state.apiKeys.indexOf(val);
      if (pos !== -1) {
        state.keyIndex = pos;
        saveApiKeysToStore(false);
        toast(`Đang dùng Key #${idx + 1}`, 'info');
      }
    });

    eyeBtn.addEventListener('click', () => {
      const isHidden = input.type === 'password';
      input.type = isHidden ? 'text' : 'password';
      eyeBtn.textContent = isHidden ? '🙈' : '👁️';
    });

    delBtn.addEventListener('click', () => {
      const val = input.value.trim();
      if (val) delete state.keyStatus[val];
      if (state.keySlots.length <= 1) {
        state.keySlots = [''];
      } else {
        state.keySlots.splice(idx, 1);
      }
      state.apiKeys = [...new Set(state.keySlots.map(s => s.trim()).filter(Boolean))];
      if (state.keyIndex >= state.apiKeys.length) state.keyIndex = 0;
      saveApiKeysToStore(true);
      toast('Đã xóa API Key', 'info');
    });

    actions.append(eyeBtn, delBtn);
    top.append(pickBtn, actions);
    card.append(top, input);
    dom.apiKeysList.appendChild(card);
  });

  updateKeySlotBadges();
}

function isRotatableKeyError(status, errMsg = '') {
  // Retry on next key for any API/HTTP error (except explicit invalid JSON payload bugs)
  if (status === 400 && /invalid json|malformed/i.test(errMsg)) return false;
  return status >= 400 || /quota|rate[\s_-]?limit|resource[\s_-]?exhausted|api[\s_-]?key|network|timeout/i.test(errMsg);
}

function exportBackupJson() {
  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    data: {
      apiKeys: state.apiKeys,
      keyIndex: state.keyIndex,
      keyRotation: state.keyRotation,
      model: state.model,
      lang: state.lang,
      style: state.style,
      autoGlossary: state.autoGlossary,
      novelMemories: state.novelMemories,
      activeNovelId: state.manualNovelId || state.activeNovelId,
      bookmarks: state.bookmarks,
      defaultProxy: state.proxyIdx,
      fontSize: state.fontSize,
      darkMode: state.darkMode,
    },
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `truyendich-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  toast('Đã xuất file backup (.json)', 'success');
}

async function importBackupJson(file) {
  if (!file) return;
  try {
    const raw = await file.text();
    const parsed = JSON.parse(raw);
    const data = parsed?.data || parsed;
    if (!data || typeof data !== 'object') throw new Error('File backup không hợp lệ');

    let restoredItems = [];

    if (Array.isArray(data.apiKeys)) {
      const cleanedKeys = parseApiKeysInput(data.apiKeys.join('\n'));
      state.apiKeys = [...new Set([...state.apiKeys, ...cleanedKeys])];
      state.keySlots = state.apiKeys.length ? [...state.apiKeys] : [''];
      if (typeof data.keyIndex === 'number') state.keyIndex = data.keyIndex;
      saveApiKeysToStore(true);
      restoredItems.push(`${cleanedKeys.length} API Key`);
    } else if (typeof data.apiKey === 'string' && data.apiKey.trim()) {
      const k = data.apiKey.trim();
      if (!state.apiKeys.includes(k)) state.apiKeys.push(k);
      state.keySlots = state.apiKeys.length ? [...state.apiKeys] : [''];
      saveApiKeysToStore(true);
      restoredItems.push('1 API Key');
    }

    if (data.keyRotation === 'round_robin' || data.keyRotation === 'failover') {
      state.keyRotation = data.keyRotation;
      store.set(STORAGE.KEY_ROTATION, state.keyRotation);
      if (dom.keyRotationSelect) dom.keyRotationSelect.value = state.keyRotation;
    }
    if (typeof data.model === 'string' && data.model) {
      state.model = resolveSupportedModel(data.model);
      store.set(STORAGE.MODEL, state.model);
      if (dom.modelSelect) dom.modelSelect.value = state.model;
    }
    if (['auto', 'jp', 'zh'].includes(data.lang)) {
      state.lang = data.lang;
      store.set(STORAGE.LANG, state.lang);
      if (dom.langSelect) dom.langSelect.value = state.lang;
      updateLangHint();
    }
    if (data.style && data.style in STYLE_PRESETS) {
      state.style = data.style;
      store.set(STORAGE.STYLE, state.style);
      if (dom.styleSelect) dom.styleSelect.value = state.style;
    }
    if (typeof data.autoGlossary === 'boolean') {
      state.autoGlossary = data.autoGlossary;
      store.set(STORAGE.AUTO_GLOSSARY, state.autoGlossary);
      if (dom.autoGlossary) dom.autoGlossary.checked = state.autoGlossary;
    }
    if (data.novelMemories && typeof data.novelMemories === 'object' && !Array.isArray(data.novelMemories)) {
      state.novelMemories = { ...state.novelMemories, ...data.novelMemories };
      saveNovelMemories();
      updateGlossaryBadge();
      restoredItems.push(`${Object.keys(data.novelMemories).length} hồ sơ truyện`);
    }
    if (Array.isArray(data.bookmarks)) {
      const existingUrls = new Set(state.bookmarks.map(b => b.url));
      const newBms = data.bookmarks.filter(b => b?.url && !existingUrls.has(b.url));
      state.bookmarks = [...state.bookmarks, ...newBms].slice(0, 30);
      store.set(STORAGE.BOOKMARKS, state.bookmarks);
      renderBookmarks();
      if (newBms.length) restoredItems.push(`${newBms.length} bookmark`);
    }

    toast(`Đã khôi phục: ${restoredItems.join(', ') || 'cấu hình'} ✅`, 'success', 4500);
  } catch (e) {
    toast(`Lỗi đọc backup: ${e.message}`, 'error', 5000);
  }
}

function stripTranslationFences(text) {
  return String(text || '')
    .replace(/^```[a-z]*\n?/i, '')
    .replace(/\n?```$/i, '')
    .trim();
}

async function callGeminiWithFailover({ systemPrompt, userPrompt, langLabel, chunkSuffix = '', signal }) {
  const totalKeys = state.apiKeys.length;
  const startIdx = ((state.keyIndex % totalKeys) + totalKeys) % totalKeys;
  let lastError = null;

  for (let attempt = 0; attempt < totalKeys; attempt++) {
    if (signal.aborted) {
      const err = new Error('Aborted');
      err.name = 'AbortError';
      throw err;
    }

    const idx = (startIdx + attempt) % totalKeys;
    const apiKey = state.apiKeys[idx];
    const keySuffix = totalKeys > 1 ? ` • Key #${idx + 1}/${totalKeys}` : '';
    setLoading(true, `Gemini đang dịch (${langLabel}${chunkSuffix}${keySuffix})...`);

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${state.model}:generateContent?key=${apiKey}`;
    const body = {
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      safetySettings: [
        { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
        { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
        { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
        { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
      ],
      generationConfig: { temperature: 0, maxOutputTokens: 32768 },
    };

    let res;
    try {
      res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal,
      });
    } catch (fetchErr) {
      if (fetchErr.name === 'AbortError' || signal.aborted) throw fetchErr;
      state.keyStatus[apiKey] = 'error';
      updateKeySlotBadges();
      lastError = fetchErr;
      if (attempt < totalKeys - 1) {
        const nextIdx = (idx + 1) % totalKeys;
        toast(`Key #${idx + 1} lỗi kết nối, chuyển sang Key #${nextIdx + 1}...`, 'warning', 2500);
        await new Promise(r => setTimeout(r, 250));
        continue;
      }
      throw fetchErr;
    }

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      const errMsg = err?.error?.message || `HTTP ${res.status}`;
      if (res.status === 429 || /quota|rate|exhausted/i.test(errMsg)) {
        state.keyStatus[apiKey] = 'limited';
      } else {
        state.keyStatus[apiKey] = 'error';
      }
      updateKeySlotBadges();
      lastError = new Error(errMsg);

      if (attempt < totalKeys - 1 && isRotatableKeyError(res.status, errMsg)) {
        const nextIdx = (idx + 1) % totalKeys;
        toast(`Key #${idx + 1} bị lỗi (${res.status}), đổi sang Key #${nextIdx + 1}...`, 'warning', 2500);
        await new Promise(r => setTimeout(r, 250));
        continue;
      }
      throw lastError;
    }

    const data = await res.json();
    const candidate = data?.candidates?.[0];
    const rawOutput = candidate?.content?.parts?.map(p => p.text).join('') || '';

    if (!rawOutput) {
      const reason = candidate?.finishReason;
      throw new Error(reason === 'SAFETY'
        ? 'Gemini chặn nội dung do vi phạm chính sách an toàn. Hãy thử model khác hoặc URL khác.'
        : 'Không nhận được bản dịch từ AI. Vui lòng thử lại.');
    }

    if (candidate?.finishReason === 'MAX_TOKENS') {
      toast('Cảnh báo: Bản dịch có thể bị cắt ngắn do vượt giới hạn token', 'warning', 5000);
    }

    state.keyStatus[apiKey] = 'ok';
    state.keyIndex = (state.keyRotation === 'round_robin' && totalKeys > 1)
      ? (idx + 1) % totalKeys
      : idx;
    state.apiKey = state.apiKeys[state.keyIndex] || apiKey;
    store.set(STORAGE.KEY_INDEX, state.keyIndex);
    updateKeySlotBadges();

    return { rawOutput, keySuffix };
  }

  throw lastError || new Error('Tất cả API Key đều không khả dụng.');
}

// ===== TRANSLATE =====
async function doTranslate(text) {
  syncKeysFromInputs(true);
  if (!state.apiKeys.length) {
    toast('Vui lòng nhập ít nhất 1 Gemini API Key trong menu!', 'error', 5000);
    openSidebar();
    return;
  }

  const lang = resolvePromptLanguage(text, state.currentUrl);
  state.detectedLang = lang;
  updateLangHint();
  const systemPrompt = lang === 'zh' ? SYSTEM_PROMPT_ZH : SYSTEM_PROMPT_JP;
  const langLabel = lang === 'zh' ? 'Truyện Trung' : 'Truyện Nhật';

  const novelId = getActiveNovelId();
  state.activeNovelId = novelId;
  const mem = ensureNovelMemory(novelId, state.bookTitle);
  const chapterKey = getCurrentChapterKey();

  const chunks = splitChapterIntoChunks(text);
  if (!chunks.length) {
    toast('Không có nội dung để dịch.', 'warning');
    return;
  }

  if (chunks.length > 1) {
    toast(`Chương dài (${text.length.toLocaleString()} ký tự) → chia thành ${chunks.length} phần để dịch sát nghĩa hơn.`, 'info', 4000);
  }

  state.abortCtrl?.abort();
  const controller = new AbortController();
  state.abortCtrl = controller;
  const translatedChunks = [];
  let lastKeySuffix = '';

  try {
    for (let i = 0; i < chunks.length; i++) {
      if (controller.signal.aborted) {
        const err = new Error('Aborted');
        err.name = 'AbortError';
        throw err;
      }

      const promptOpts = chunks.length > 1
        ? {
            chunkIndex: i + 1,
            chunkTotal: chunks.length,
            ...(i > 0 ? { contextOverride: extractTailContext(translatedChunks[i - 1], 600) } : {}),
          }
        : {};

      const userPrompt = buildTranslateUserPrompt(
        chunks[i],
        mem,
        state.style,
        state.autoGlossary,
        chapterKey,
        promptOpts
      );

      const chunkSuffix = chunks.length > 1 ? ` • Phần ${i + 1}/${chunks.length}` : '';
      const { rawOutput, keySuffix } = await callGeminiWithFailover({
        systemPrompt,
        userPrompt,
        langLabel,
        chunkSuffix,
        signal: controller.signal,
      });
      lastKeySuffix = keySuffix;

      const { translation, updates } = extractTranslationAndGlossary(rawOutput);
      const cleanChunk = stripTranslationFences(translation || rawOutput);
      translatedChunks.push(cleanChunk);

      if (state.autoGlossary && updates.length > 0) {
        mergeGlossaryUpdates(mem, updates);
        saveNovelMemories();
        updateGlossaryBadge();
      }

      if (i < chunks.length - 1) {
        await new Promise(r => setTimeout(r, 250));
      }
    }

    if (controller.signal.aborted) return;

    const combinedTranslation = translatedChunks.filter(Boolean).join('\n\n');
    if (chapterKey && chapterKey !== mem.lastTranslatedChapterKey) {
      mem.prevContext = mem.latestContext || '';
      mem.prevChapterKey = mem.lastTranslatedChapterKey || '';
    }
    mem.latestContext = extractTailContext(combinedTranslation);
    mem.lastTranslatedChapterKey = chapterKey;
    mem.lastChapterLabel = state.chapterLabel || '';
    if (state.currentUrl && state.currentUrl !== DEFAULT_URL && !state.currentUrl.startsWith('offline://')) {
      mem.lastUrl = state.currentUrl;
    }
    mem.updatedAt = Date.now();
    saveNovelMemories();
    updateGlossaryBadge();

    state.translatedText = combinedTranslation;
    showTranslation(combinedTranslation, lang, { scrollRatio: 0 });
    saveOnlineSession(0);
    const partInfo = chunks.length > 1 ? ` • ${chunks.length} phần` : '';
    toast(`✅ Dịch xong (${langLabel}${partInfo}${lastKeySuffix})!`, 'success');
  } catch (e) {
    if (state.abortCtrl && state.abortCtrl !== controller) return;
    if (state.abortCtrl === controller) setLoading(false);
    if (e.name === 'AbortError' || controller.signal.aborted) {
      toast('Đã hủy dịch', 'info');
    } else {
      const failedPart = chunks.length > 1 ? ` (lỗi ở phần ${translatedChunks.length + 1}/${chunks.length})` : '';
      toast(`Lỗi${failedPart}: ${e.message}`, 'error', 6000);
      showError('Lỗi dịch AI', `Gemini không thể dịch nội dung này${failedPart}. Vui lòng kiểm tra lại API Key hoặc thử model khác.\nChi tiết: ${e.message}`, state.currentUrl);
    }
  } finally {
    if (state.abortCtrl === controller) setLoading(false);
  }
}

function showTranslation(text, lang = state.detectedLang || 'jp', options = {}) {
  hideAll();

  // Kiểm tra nếu AI trả về nguyên văn tiếng Nhật hoặc tiếng Trung thay vì tiếng Việt
  if (lang === 'jp') {
    const jpRegex = /[\u3040-\u309F\u30A0-\u30FF]/;
    if (jpRegex.test(text) && text.length > 100) {
      toast('Cảnh báo: Bản dịch có vẻ vẫn chứa tiếng Nhật', 'warning', 5000);
    }
  } else if (lang === 'zh') {
    const hanziCount = (text.match(/[\u4E00-\u9FFF\u3400-\u4DBF]/g) || []).length;
    if (hanziCount > 15 && text.length > 100) {
      toast('Cảnh báo: Bản dịch có vẻ vẫn chứa nhiều chữ Hán chưa dịch', 'warning', 5000);
    }
  }

  // Loại bỏ các khối code markdown nếu Gemini bao quanh bản dịch
  let cleaned = text.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```[a-z]*\n?/i, '').replace(/\n?```$/i, '').trim();
  }

  // Loại bỏ các câu dẫn thừa nếu có
  cleaned = cleaned.replace(/^(Dưới đây là bản dịch|Bản dịch tiếng Việt|Đây là bản dịch):?\s*\n*/i, '');

  dom.translationContent.style.display = 'block';
  dom.chapterEnd.style.display = 'none';

  // Tách đoạn văn linh hoạt hơn
  const paragraphs = cleaned.split(/\n\s*\n/).filter(p => p.trim());

  const html = paragraphs.length > 0
    ? paragraphs.map(p => `<p>${escHtml(p.trim())}</p>`).join('')
    : `<p>${escHtml(cleaned)}</p>`;

  dom.chapterBody.innerHTML = html;
  dom.chapterEnd.style.display = 'block';

  restoreScrollRatio(options.scrollRatio || 0);
}

// ===== HELPERS =====
function hideAll() {
  dom.welcomeScreen.style.display = 'none';
  dom.translationContent.style.display = 'none';
  dom.manualArea.style.display = 'none';
  dom.errorScreen.style.display = 'none';
  dom.libraryView.style.display = 'none';
}

function escHtml(t) {
  return t
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/\n/g, '<br>');
}

function applyFontSize(size) {
  state.fontSize = Math.max(FONT_MIN, Math.min(FONT_MAX, size));
  document.documentElement.style.setProperty('--reader-size', state.fontSize + 'px');
  dom.fsValue.textContent = state.fontSize;
  store.set(STORAGE.FONT_SIZE, state.fontSize);
}

function applyDarkMode(dark) {
  state.darkMode = dark;
  document.body.classList.toggle('light', !dark);
  store.set(STORAGE.DARK_MODE, dark);
}

// ===== SIDEBAR =====
function openSidebar() { dom.sidebar.classList.add('open'); dom.overlay.classList.add('active'); }
function closeSidebar() { dom.sidebar.classList.remove('open'); dom.overlay.classList.remove('active'); }

// ===== BOOKMARKS =====
function renderBookmarks() {
  if (!state.bookmarks.length) {
    dom.bookmarksList.innerHTML = '<p class="empty-hint">Chưa có bookmark nào</p>';
    return;
  }
  dom.bookmarksList.innerHTML = state.bookmarks.map((b, i) => `
    <div class="bm-item" data-i="${i}">
      <span class="bm-title" title="${escHtml(b.url)}">🔗 ${escHtml(b.title)}</span>
      <button class="bm-del" data-i="${i}">✕</button>
    </div>
  `).join('');
}

function addBookmark() {
  const url = state.currentUrl;
  if (!url || url === DEFAULT_URL) { toast('Chưa có trang để bookmark', 'warning'); return; }
  if (state.bookmarks.some(b => b.url === url)) { toast('Đã bookmark rồi', 'warning'); return; }

  const info = parseChapterInfo(url);
  const label = state.chapterLabel || (info?.sequential ? `Chương ${info.num}` : '');
  const sourceName = state.bookTitle || new URL(url).hostname.replace(/^www\./, '');
  const title = [sourceName, label].filter(Boolean).join(' - ');
  state.bookmarks.unshift({ url, title: title.slice(0, 60) });
  if (state.bookmarks.length > 30) state.bookmarks.pop();
  store.set(STORAGE.BOOKMARKS, state.bookmarks);
  renderBookmarks();
  toast('Đã thêm bookmark!', 'success');
}

// ===== GLOSSARY MODAL UI =====
let modalEditingNovelId = null;
let modalConfirmClearPending = false;

function openGlossaryModal(targetNovelId = null) {
  if (!dom.glossaryModal) return;
  modalEditingNovelId = targetNovelId || getActiveNovelId();
  ensureNovelMemory(modalEditingNovelId, state.bookTitle);
  saveNovelMemories();
  modalConfirmClearPending = false;
  renderGlossaryModal();
  dom.glossaryModal.style.display = 'flex';
}

function closeGlossaryModal() {
  if (!dom.glossaryModal) return;
  dom.glossaryModal.style.display = 'none';
  modalConfirmClearPending = false;
}

function createCharCardElement(charData = {}, idx = 0) {
  const card = document.createElement('div');
  card.className = `glossary-char-card${charData.locked ? ' locked' : ''}`;
  card.dataset.locked = charData.locked ? '1' : '0';

  const rowTop = document.createElement('div');
  rowTop.className = 'glossary-row-top';

  const origInput = document.createElement('input');
  origInput.type = 'text';
  origInput.className = 'glossary-input gl-orig';
  origInput.placeholder = 'Tên gốc (VD: 云芝)';
  origInput.value = charData.orig || '';

  const nameInput = document.createElement('input');
  nameInput.type = 'text';
  nameInput.className = 'glossary-input gl-name';
  nameInput.placeholder = 'Tên dịch (VD: Vân Chi)';
  nameInput.value = charData.name || '';

  const genderSelect = document.createElement('select');
  genderSelect.className = 'glossary-input gl-gender';
  ['Nam', 'Nữ', 'Khác', 'Không rõ'].forEach(g => {
    const opt = document.createElement('option');
    opt.value = g;
    opt.textContent = g;
    genderSelect.appendChild(opt);
  });
  genderSelect.value = normalizeGender(charData.gender);

  const lockBtn = document.createElement('button');
  lockBtn.type = 'button';
  lockBtn.className = `btn-mini gl-lock${charData.locked ? ' active-lock' : ''}`;
  lockBtn.title = 'Khóa để AI không tự ý ghi đè';
  lockBtn.textContent = charData.locked ? '🔒' : '🔓';
  lockBtn.addEventListener('click', () => {
    const nextLocked = card.dataset.locked !== '1';
    card.dataset.locked = nextLocked ? '1' : '0';
    card.classList.toggle('locked', nextLocked);
    lockBtn.classList.toggle('active-lock', nextLocked);
    lockBtn.textContent = nextLocked ? '🔒' : '🔓';
  });

  const delBtn = document.createElement('button');
  delBtn.type = 'button';
  delBtn.className = 'btn-mini btn-mini-del';
  delBtn.title = 'Xóa nhân vật';
  delBtn.textContent = '✕';
  delBtn.addEventListener('click', () => {
    card.remove();
    updateModalCharCount();
  });

  // Auto-lock on manual user edit so AI won't override user's correction
  const autoLockOnEdit = () => {
    if (card.dataset.locked !== '1') {
      card.dataset.locked = '1';
      card.classList.add('locked');
      lockBtn.classList.add('active-lock');
      lockBtn.textContent = '🔒';
    }
  };
  [origInput, nameInput, genderSelect].forEach(el => el.addEventListener('change', autoLockOnEdit));

  rowTop.append(origInput, nameInput, genderSelect, lockBtn, delBtn);

  const rowBottom = document.createElement('div');
  rowBottom.className = 'glossary-row-bottom';

  const pronounInput = document.createElement('input');
  pronounInput.type = 'text';
  pronounInput.className = 'glossary-input gl-pronoun3';
  pronounInput.placeholder = 'Ngôi 3 (VD: nàng / cô / hắn)';
  pronounInput.value = charData.pronoun3 || '';

  const relInput = document.createElement('input');
  relInput.type = 'text';
  relInput.className = 'glossary-input gl-relations';
  relInput.placeholder = 'Vai trò & xưng hô (VD: Đại sư tỷ; với Lục Dương: tỷ - đệ)';
  const combinedRel = [charData.role, charData.relations].filter(Boolean).join(' • ');
  relInput.value = combinedRel;

  [pronounInput, relInput].forEach(el => el.addEventListener('change', autoLockOnEdit));

  rowBottom.append(pronounInput, relInput);
  card.append(rowTop, rowBottom);
  return card;
}

function updateModalCharCount() {
  if (dom.glossaryCharCount && dom.glossaryCharList) {
    dom.glossaryCharCount.textContent = String(dom.glossaryCharList.children.length);
  }
}

function renderGlossaryModal() {
  const mem = ensureNovelMemory(modalEditingNovelId);
  const allMems = Object.values(state.novelMemories)
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

  if (dom.glossaryNovelSelect) {
    dom.glossaryNovelSelect.innerHTML = '';
    for (const m of allMems) {
      const opt = document.createElement('option');
      opt.value = m.id;
      const count = m.characters?.length || 0;
      opt.textContent = `${m.title || defaultNovelTitleForId(m.id)} (${count} NV)`;
      dom.glossaryNovelSelect.appendChild(opt);
    }
    dom.glossaryNovelSelect.value = mem.id;
  }

  if (dom.glossaryNovelSub) {
    dom.glossaryNovelSub.textContent = `ID hồ sơ: ${mem.id}`;
  }
  if (dom.glossaryNovelTitleInput) {
    dom.glossaryNovelTitleInput.value = mem.title || '';
  }
  if (dom.glossaryCustomRules) {
    dom.glossaryCustomRules.value = mem.customRules || '';
  }
  if (dom.glossaryContextStatus) {
    const ctxLen = (mem.latestContext || '').length;
    dom.glossaryContextStatus.textContent = ctxLen > 0
      ? `Đã lưu ngữ cảnh (${ctxLen} ký tự${mem.lastChapterLabel ? ' • ' + mem.lastChapterLabel : ''})`
      : 'Chưa có ngữ cảnh chương trước';
  }
  if (dom.glossaryClearContextBtn) {
    dom.glossaryClearContextBtn.disabled = !(mem.latestContext || mem.prevContext);
  }
  if (dom.glossaryCharList) {
    dom.glossaryCharList.innerHTML = '';
    mem.characters.forEach((c, idx) => {
      dom.glossaryCharList.appendChild(createCharCardElement(c, idx));
    });
  }
  if (dom.glossarySaveTranslateBtn) {
    dom.glossarySaveTranslateBtn.style.display = state.rawText ? 'inline-flex' : 'none';
  }
  if (dom.glossaryClearAllBtn) {
    dom.glossaryClearAllBtn.textContent = '🗑️ Xóa hồ sơ';
  }
  updateModalCharCount();
}

function readGlossaryFromModal() {
  const mem = ensureNovelMemory(modalEditingNovelId);
  if (dom.glossaryNovelTitleInput) {
    mem.title = dom.glossaryNovelTitleInput.value.trim() || defaultNovelTitleForId(mem.id);
  }
  if (dom.glossaryCustomRules) {
    mem.customRules = dom.glossaryCustomRules.value.trim();
  }

  const chars = [];
  if (dom.glossaryCharList) {
    for (const card of Array.from(dom.glossaryCharList.children)) {
      const orig = card.querySelector('.gl-orig')?.value.trim() || '';
      const name = card.querySelector('.gl-name')?.value.trim() || '';
      const gender = normalizeGender(card.querySelector('.gl-gender')?.value);
      const pronoun3 = card.querySelector('.gl-pronoun3')?.value.trim() || '';
      const relRaw = card.querySelector('.gl-relations')?.value.trim() || '';
      const locked = card.dataset.locked === '1';
      if (!orig && !name) continue;

      let role = '';
      let relations = relRaw;
      const dotIdx = relRaw.indexOf('•');
      if (dotIdx !== -1) {
        role = relRaw.slice(0, dotIdx).trim();
        relations = relRaw.slice(dotIdx + 1).trim();
      }
      chars.push({ orig, name: name || orig, gender, pronoun3, role, relations, locked });
    }
  }
  mem.characters = chars;
  mem.updatedAt = Date.now();

  // If manual mode, bind active profile to the selected novel
  if (state.currentUrl === DEFAULT_URL || !state.currentUrl) {
    state.manualNovelId = mem.id;
    store.set(STORAGE.ACTIVE_NOVEL_ID, mem.id);
  }
  state.activeNovelId = mem.id;
  saveNovelMemories();
  updateGlossaryBadge();
  return mem;
}

// ===== INIT =====
function resolveSupportedModel(modelId) {
  const id = typeof modelId === 'string' ? modelId.trim() : '';
  if (!id) return DEFAULT_MODEL;
  if (typeof dom !== 'undefined' && dom.modelSelect?.options?.length) {
    const valid = Array.from(dom.modelSelect.options).some(opt => opt.value === id);
    return valid ? id : DEFAULT_MODEL;
  }
  return id === 'gemini-2.5-pro' || id === 'gemini-2.5-flash' ? DEFAULT_MODEL : id;
}

function init() {
  loadApiKeysFromStore();
  const savedRotation = store.get(STORAGE.KEY_ROTATION, DEFAULT_KEY_ROTATION);
  state.keyRotation = ['round_robin', 'failover'].includes(savedRotation) ? savedRotation : DEFAULT_KEY_ROTATION;
  const savedModel = store.get(STORAGE.MODEL, DEFAULT_MODEL);
  state.model = resolveSupportedModel(savedModel);
  if (state.model !== savedModel) store.set(STORAGE.MODEL, state.model);
  const savedLang = store.get(STORAGE.LANG, DEFAULT_LANG);
  state.lang = ['auto', 'jp', 'zh'].includes(savedLang) ? savedLang : DEFAULT_LANG;
  const savedStyle = store.get(STORAGE.STYLE, DEFAULT_STYLE);
  state.style = savedStyle in STYLE_PRESETS ? savedStyle : DEFAULT_STYLE;
  const savedAutoGlossary = store.get(STORAGE.AUTO_GLOSSARY, true);
  state.autoGlossary = typeof savedAutoGlossary === 'boolean' ? savedAutoGlossary : true;
  const savedMemories = store.get(STORAGE.NOVEL_MEMORIES, {});
  state.novelMemories = (savedMemories && typeof savedMemories === 'object' && !Array.isArray(savedMemories)) ? savedMemories : {};
  state.manualNovelId = store.get(STORAGE.ACTIVE_NOVEL_ID, '');
  state.currentUrl = store.get(STORAGE.LAST_URL, DEFAULT_URL);
  state.activeNovelId = getNovelIdentity(state.currentUrl, '');
  state.bookmarks = store.get(STORAGE.BOOKMARKS, []);
  state.fontSize = store.get(STORAGE.FONT_SIZE, 18);
  state.darkMode = store.get(STORAGE.DARK_MODE, true);
  state.activeTab = store.get(STORAGE.ACTIVE_TAB, 'online');
  const savedProxy = store.get(STORAGE.DEFAULT_PROXY, 0);
  state.proxyIdx = (typeof savedProxy === 'number' && savedProxy >= 0 && savedProxy < PROXIES.length) ? savedProxy : 0;

  renderApiKeys();
  if (dom.keyRotationSelect) dom.keyRotationSelect.value = state.keyRotation;
  dom.modelSelect.value = state.model;
  if (dom.langSelect) dom.langSelect.value = state.lang;
  if (dom.styleSelect) dom.styleSelect.value = state.style;
  if (dom.autoGlossary) dom.autoGlossary.checked = state.autoGlossary;
  updateLangHint();
  updateGlossaryBadge();
  if (dom.proxySelect) dom.proxySelect.value = String(state.proxyIdx);
  dom.urlInput.value = state.currentUrl;
  dom.openSourceBtn.href = state.currentUrl;
  dom.darkMode.checked = state.darkMode;

  applyFontSize(state.fontSize);
  applyDarkMode(state.darkMode);
  renderBookmarks();
  updateNavButtons(state.currentUrl);

  bindEvents();
  syncPersistentStorage();

  // Restore last online reading session immediately if user was reading online
  if (state.activeTab === 'online') {
    const lastOnline = store.get(STORAGE.LAST_ONLINE_SESSION, null);
    if (lastOnline && (lastOnline.translatedText || lastOnline.rawText)) {
      restoreOnlineSession(lastOnline);
    }
  } else if (state.activeTab === 'library') {
    switchTab('library', { skipAutoReload: true });
    dom.novelTitle.textContent = 'Thư viện Novel';
  }

  // Load library data asynchronously and restore last library reading session if active
  loadLibraryData().then(() => {
    if (state.activeTab === 'library') {
      const lastLib = store.get(STORAGE.LAST_LIB_SESSION, null);
      if (lastLib && lastLib.novelId) {
        const novel = state.libraryNovels.find(n => n.id === lastLib.novelId);
        if (novel && lastLib.chapterNum) {
          const chapter = novel.chapters.find(c => c.num === lastLib.chapterNum);
          if (chapter) {
            switchTab('library', { skipAutoReload: true });
            readLibraryChapter(novel, chapter, { scrollRatio: lastLib.scrollRatio || 0 });
            return;
          }
        }
        if (novel) {
          switchTab('library', { skipAutoReload: true });
          showNovelDetail(novel.id);
          return;
        }
      }
      switchTab('library');
    }
  });
}

// ===== EVENTS =====
function bindEvents() {
  // Sidebar
  dom.menuBtn.addEventListener('click', openSidebar);
  dom.sidebarClose.addEventListener('click', closeSidebar);
  dom.overlay.addEventListener('click', closeSidebar);
  dom.welcomeOpenBtn.addEventListener('click', openSidebar);

  // API Keys (per-key slot inputs, add/save, rotation mode, backup export/import)
  if (dom.addKeySlotBtn) {
    dom.addKeySlotBtn.addEventListener('click', () => {
      syncKeysFromInputs(false);
      state.keySlots.push('');
      renderApiKeys();
      const inputs = dom.apiKeysList?.querySelectorAll('.key-slot-input');
      const lastInput = inputs?.[inputs.length - 1];
      lastInput?.focus();
    });
  }
  dom.saveApiKey.addEventListener('click', () => {
    syncKeysFromInputs(false);
    if (!state.apiKeys.length) {
      toast('Chưa có API Key nào được nhập', 'error');
      return;
    }
    state.keySlots = [...state.apiKeys];
    saveApiKeysToStore(true);
    toast(`Đã lưu ${state.apiKeys.length} API Key ✅`, 'success');
  });
  if (dom.keyRotationSelect) {
    dom.keyRotationSelect.addEventListener('change', () => {
      state.keyRotation = dom.keyRotationSelect.value;
      store.set(STORAGE.KEY_ROTATION, state.keyRotation);
      toast(
        state.keyRotation === 'round_robin'
          ? 'Chế độ: Xoay vòng mỗi chương + tự đổi khi lỗi'
          : 'Chế độ: Dùng key hiện tại, lỗi tự đổi sang key tiếp',
        'info'
      );
      updateKeySlotBadges();
    });
  }
  if (dom.exportBackupBtn) {
    dom.exportBackupBtn.addEventListener('click', exportBackupJson);
  }
  if (dom.importBackupBtn && dom.importBackupFile) {
    dom.importBackupBtn.addEventListener('click', () => dom.importBackupFile.click());
    dom.importBackupFile.addEventListener('change', e => {
      const file = e.target.files?.[0];
      if (file) importBackupJson(file);
      dom.importBackupFile.value = '';
    });
  }

  // Model
  dom.modelSelect.addEventListener('change', () => {
    state.model = dom.modelSelect.value;
    store.set(STORAGE.MODEL, state.model);
    toast(`Model: ${state.model}`, 'info');
  });

  // Language / Prompt Select
  if (dom.langSelect) {
    dom.langSelect.addEventListener('change', () => {
      state.lang = dom.langSelect.value;
      store.set(STORAGE.LANG, state.lang);
      updateLangHint();
      const labels = {
        auto: 'Tự động (Nhật / Trung)',
        jp: 'Truyện Nhật (Light Novel)',
        zh: 'Truyện Trung (Tiên hiệp / Đô thị)',
      };
      toast(`Prompt: ${labels[state.lang] || state.lang}`, 'info');
    });
  }

  // Pronoun Style Select & Auto Glossary Toggle
  if (dom.styleSelect) {
    dom.styleSelect.addEventListener('change', () => {
      state.style = dom.styleSelect.value;
      store.set(STORAGE.STYLE, state.style);
      toast('Đã đổi phong cách xưng hô', 'info');
    });
  }
  if (dom.autoGlossary) {
    dom.autoGlossary.addEventListener('change', () => {
      state.autoGlossary = dom.autoGlossary.checked;
      store.set(STORAGE.AUTO_GLOSSARY, state.autoGlossary);
      toast(state.autoGlossary ? 'Đã bật tự nhớ nhân vật & xưng hô' : 'Đã tắt tự động cập nhật hồ sơ', 'info');
    });
  }

  // Glossary Modal events
  if (dom.glossaryBtn) dom.glossaryBtn.addEventListener('click', () => openGlossaryModal());
  if (dom.sidebarGlossaryBtn) dom.sidebarGlossaryBtn.addEventListener('click', () => { closeSidebar(); openGlossaryModal(); });
  if (dom.glossaryCloseBtn) dom.glossaryCloseBtn.addEventListener('click', closeGlossaryModal);
  if (dom.glossaryModal) {
    dom.glossaryModal.addEventListener('click', e => {
      if (e.target === dom.glossaryModal) closeGlossaryModal();
    });
  }
  if (dom.glossaryNovelSelect) {
    dom.glossaryNovelSelect.addEventListener('change', () => {
      modalEditingNovelId = dom.glossaryNovelSelect.value;
      modalConfirmClearPending = false;
      renderGlossaryModal();
    });
  }
  if (dom.glossaryNewNovelBtn) {
    dom.glossaryNewNovelBtn.addEventListener('click', () => {
      const id = `manual:${Date.now()}`;
      const count = Object.keys(state.novelMemories).length + 1;
      ensureNovelMemory(id, `Truyện mới #${count}`);
      modalEditingNovelId = id;
      state.manualNovelId = id;
      state.activeNovelId = id;
      store.set(STORAGE.ACTIVE_NOVEL_ID, id);
      saveNovelMemories();
      renderGlossaryModal();
      updateGlossaryBadge();
      dom.glossaryNovelTitleInput?.focus();
      dom.glossaryNovelTitleInput?.select();
    });
  }
  if (dom.glossaryAddCharBtn) {
    dom.glossaryAddCharBtn.addEventListener('click', () => {
      const card = createCharCardElement({ gender: 'Nam', locked: true });
      dom.glossaryCharList?.prepend(card);
      updateModalCharCount();
      card.querySelector('.gl-name')?.focus();
    });
  }
  if (dom.glossaryClearContextBtn) {
    dom.glossaryClearContextBtn.addEventListener('click', () => {
      const mem = ensureNovelMemory(modalEditingNovelId);
      mem.latestContext = '';
      mem.prevContext = '';
      mem.lastTranslatedChapterKey = '';
      mem.prevChapterKey = '';
      saveNovelMemories();
      renderGlossaryModal();
      toast('Đã xóa ngữ cảnh chương trước', 'info');
    });
  }
  if (dom.glossaryClearAllBtn) {
    dom.glossaryClearAllBtn.addEventListener('click', () => {
      if (!modalConfirmClearPending) {
        modalConfirmClearPending = true;
        dom.glossaryClearAllBtn.textContent = '⚠️ Xác nhận xóa?';
        return;
      }
      const id = modalEditingNovelId;
      delete state.novelMemories[id];
      if (state.manualNovelId === id) {
        state.manualNovelId = '';
        store.set(STORAGE.ACTIVE_NOVEL_ID, '');
      }
      modalEditingNovelId = getNovelIdentity(state.currentUrl, state.bookTitle);
      ensureNovelMemory(modalEditingNovelId, state.bookTitle);
      saveNovelMemories();
      modalConfirmClearPending = false;
      renderGlossaryModal();
      updateGlossaryBadge();
      toast('Đã xóa hồ sơ truyện', 'info');
    });
  }
  if (dom.glossarySaveBtn) {
    dom.glossarySaveBtn.addEventListener('click', () => {
      readGlossaryFromModal();
      closeGlossaryModal();
      toast('Đã lưu hồ sơ nhân vật & xưng hô ✅', 'success');
    });
  }
  if (dom.glossarySaveTranslateBtn) {
    dom.glossarySaveTranslateBtn.addEventListener('click', () => {
      readGlossaryFromModal();
      closeGlossaryModal();
      if (state.rawText) doTranslate(state.rawText);
    });
  }

  // Proxy Select
  if (dom.proxySelect) {
    dom.proxySelect.addEventListener('change', () => {
      const idx = parseInt(dom.proxySelect.value, 10) || 0;
      state.proxyIdx = idx;
      store.set(STORAGE.DEFAULT_PROXY, idx);
      toast(`Đã chọn Proxy mặc định: ${PROXIES[idx].name}`, 'info');
    });
  }

  // Go button
  dom.goBtn.addEventListener('click', () => {
    const url = dom.urlInput.value.trim();
    if (!url) return;
    closeSidebar();
    fetchAndTranslate(url);
  });
  dom.urlInput.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); dom.goBtn.click(); }
  });

  // Translate button (re-translate raw text or re-fetch)
  dom.translateBtn.addEventListener('click', () => {
    if (state.rawText) doTranslate(state.rawText);
    else fetchAndTranslate(state.currentUrl);
  });

  // Error screen buttons
  dom.errorRetryBtn.addEventListener('click', () => fetchAndTranslate(state.currentUrl));
  dom.errorManualBtn.addEventListener('click', () => {
    showManual(state.currentUrl, 'Nhập thủ công theo yêu cầu');
  });

  // Font size
  dom.fsDown.addEventListener('click', () => applyFontSize(state.fontSize - 1));
  dom.fsUp.addEventListener('click', () => applyFontSize(state.fontSize + 1));

  // Dark mode
  dom.darkMode.addEventListener('change', () => applyDarkMode(dom.darkMode.checked));

  // Bookmarks
  dom.addBookmark.addEventListener('click', addBookmark);
  dom.bookmarksList.addEventListener('click', e => {
    const i = parseInt(e.target.dataset.i ?? e.target.closest('[data-i]')?.dataset.i);
    if (isNaN(i)) return;
    if (e.target.classList.contains('bm-del')) {
      state.bookmarks.splice(i, 1);
      store.set(STORAGE.BOOKMARKS, state.bookmarks);
      renderBookmarks();
    } else {
      const bm = state.bookmarks[i];
      if (bm) { closeSidebar(); fetchAndTranslate(bm.url); }
    }
  });

  // Quick links
  document.querySelectorAll('.ql-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      dom.urlInput.value = btn.dataset.url;
      closeSidebar();
    });
  });

  // Chapter navigation
  dom.prevBtn.addEventListener('click', () => navigateChapter(-1));
  dom.nextBtn.addEventListener('click', () => navigateChapter(+1));

  // Manual paste confirm (supports both plain text and pasted HTML source)
  dom.confirmManual.addEventListener('click', () => {
    const raw = dom.manualPasteArea.value.trim();
    if (!raw) { toast('Vui lòng dán nội dung vào trước!', 'warning'); return; }

    const looksLikeHtml = /^\s*<!doctype\s+html/i.test(raw) || /<(html|head|body|div|script|meta|link|title)\b[^>]*>/i.test(raw);
    let textToTranslate = raw;

    hideAll();
    if (looksLikeHtml) {
      const parsed = parseChapterHtml(raw, state.currentUrl);
      if (parsed.text && parsed.text.length >= 30) {
        textToTranslate = parsed.text;
        applyParsedChapter(parsed, state.currentUrl);
        toast('Đã tự động trích xuất nội dung từ HTML', 'info');
      } else {
        state.rawText = raw;
        dom.chapterHeader.innerHTML = `<div>Nhập thủ công</div><h1>Nội dung dán</h1>`;
      }
    } else {
      state.rawText = raw;
      state.translatedText = '';
      state.prevUrl = null;
      state.nextUrl = null;
      state.bookTitle = '';
      state.chapterTitle = '';
      state.chapterLabel = extractChapterLabel(raw.split('\n')[0] || '', state.currentUrl);
      state.activeNovelId = getNovelIdentity(state.currentUrl, '');
      renderOnlineChapterHeader();
      updateGlossaryBadge();
    }

    dom.translationContent.style.display = 'block';
    dom.chapterBody.innerHTML = '';
    saveOnlineSession(0);
    doTranslate(textToTranslate);
  });

  // Cancel
  dom.cancelBtn.addEventListener('click', () => {
    state.abortCtrl?.abort();
    setLoading(false);
    toast('Đã hủy', 'info');
  });

  // Sidebar tab clicks
  dom.tabOnline.addEventListener('click', () => { closeSidebar(); switchTab('online'); });
  dom.tabLibrary.addEventListener('click', () => { closeSidebar(); switchTab('library'); });

  // Library home button and back button
  dom.btnLibraryHome.addEventListener('click', () => { closeSidebar(); showLibraryDashboard(); });
  dom.libBackBtn.addEventListener('click', showLibraryDashboard);

  // Sidebar novel search and filtering
  dom.sidebarNovelSearch.addEventListener('input', () => {
    renderSidebarNovels(dom.sidebarNovelSearch.value);
  });

  // Detail view chapter search
  dom.chapterSearchInput.addEventListener('input', () => {
    if (state.selectedNovel) renderChapterList(state.selectedNovel, dom.chapterSearchInput.value);
  });

  // Click on a novel card in grid
  dom.libraryGrid.addEventListener('click', e => {
    const card = e.target.closest('.novel-card');
    if (card) {
      const id = card.dataset.id;
      showNovelDetail(id);
    }
  });

  // Click on sidebar novel quick list
  dom.sidebarNovelsList.addEventListener('click', e => {
    const item = e.target.closest('[data-novel-id]');
    if (item) {
      const id = item.dataset.novelId;
      closeSidebar();
      switchTab('library');
      showNovelDetail(id);
    }
  });

  // Click on a chapter in list
  dom.detailChaptersList.addEventListener('click', e => {
    const item = e.target.closest('.chapter-item');
    if (item && state.selectedNovel) {
      const num = parseInt(item.dataset.num);
      const chapter = state.selectedNovel.chapters.find(c => c.num === num);
      if (chapter) {
        readLibraryChapter(state.selectedNovel, chapter);
      }
    }
  });

  // Save scroll progress for current online/library chapter
  let scrollSaveTimer = null;
  const persistCurrentScroll = () => {
    if (state.activeTab === 'online' && (state.translatedText || state.rawText)) {
      if (dom.translationContent.style.display !== 'none') saveOnlineSession();
    } else if (state.activeTab === 'library' && state.selectedNovel && state.selectedChapter) {
      if (dom.translationContent.style.display !== 'none') saveLibrarySession();
    }
  };
  if (dom.readerArea) {
    dom.readerArea.addEventListener('scroll', () => {
      clearTimeout(scrollSaveTimer);
      scrollSaveTimer = setTimeout(persistCurrentScroll, 250);
    }, { passive: true });
  }
  window.addEventListener('beforeunload', persistCurrentScroll);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      persistCurrentScroll();
    } else if (document.visibilityState === 'visible' && state.isLoading) {
      acquireWakeLock();
    }
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); dom.translateBtn.click(); }
    if (e.key === 'Escape') { closeGlossaryModal(); closeSidebar(); state.abortCtrl?.abort(); setLoading(false); }
    const modalOpen = dom.glossaryModal && dom.glossaryModal.style.display !== 'none';
    if (!modalOpen && !e.target.matches('input,textarea,select')) {
      if (e.key === 'ArrowRight') navigateChapter(+1);
      if (e.key === 'ArrowLeft') navigateChapter(-1);
    }
  });
}

function navigateChapter(delta) {
  if (state.activeTab === 'library' && state.selectedNovel && state.selectedChapter) {
    const novel = state.selectedNovel;
    const currentNum = state.selectedChapter.num;
    const idx = novel.chapters.findIndex(c => c.num === currentNum);
    if (idx === -1) return;
    const newIdx = idx + delta;
    if (newIdx >= 0 && newIdx < novel.chapters.length) {
      readLibraryChapter(novel, novel.chapters[newIdx]);
    } else {
      toast(delta > 0 ? 'Đã ở chương cuối cùng' : 'Đã ở chương đầu tiên', 'info');
    }
  } else {
    if (delta < 0 && state.prevUrl) {
      fetchAndTranslate(state.prevUrl);
      return;
    }
    if (delta > 0 && state.nextUrl) {
      fetchAndTranslate(state.nextUrl);
      return;
    }
    const info = parseChapterInfo(state.currentUrl);
    if (!info || !info.sequential) {
      toast(delta > 0 ? 'Không có link chương tiếp theo' : 'Không có link chương trước', 'warning');
      return;
    }
    const newUrl = buildChapterUrl(info, delta);
    if (!newUrl) { toast('Đã ở chương đầu tiên', 'info'); return; }
    fetchAndTranslate(newUrl);
  }
}

// ===== LIBRARY HELPER FUNCTIONS =====

async function loadLibraryData() {
  try {
    const res = await fetch('novels.json');
    if (!res.ok) throw new Error('Không thể tải tệp novels.json');
    state.libraryNovels = await res.json();
    state.libraryProgress = store.get(STORAGE.LIB_PROGRESS, {});

    renderLibraryGrid();
    renderSidebarNovels();
  } catch (e) {
    console.error('Lỗi tải dữ liệu thư viện:', e);
    toast('Không thể tải thư viện offline', 'error');
  }
}

function renderLibraryGrid() {
  if (!state.libraryNovels || state.libraryNovels.length === 0) {
    dom.libraryGrid.innerHTML = '<p class="empty-hint">Chưa có truyện nào trong thư mục Novel</p>';
    return;
  }

  dom.libraryGrid.innerHTML = state.libraryNovels.map((novel, index) => {
    const gradientClass = `novel-cover-gradient-${(index % 6) + 1}`;
    const firstLetter = novel.title.charAt(0).toUpperCase();
    const lastReadNum = state.libraryProgress[novel.id] || 0;
    const progressPercent = novel.chapterCount > 0 ? (lastReadNum / novel.chapterCount) * 100 : 0;

    return `
      <div class="novel-card" data-id="${novel.id}">
        <div class="novel-cover ${gradientClass}">
          <span class="novel-cover-badge">${novel.chapterCount} Ch.</span>
          <span class="novel-cover-letter">${firstLetter}</span>
        </div>
        ${progressPercent > 0 ? `<div class="novel-card-progress-bar" style="width: ${progressPercent}%"></div>` : ''}
        <div class="novel-info">
          <div class="novel-card-title" title="${novel.title}">${novel.title}</div>
          <div class="novel-card-meta">
            ${lastReadNum > 0 ? `Đang đọc: C. ${lastReadNum}` : 'Chưa đọc'}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderSidebarNovels(filter = '') {
  const query = filter.toLowerCase().trim();
  const filtered = state.libraryNovels.filter(n => n.title.toLowerCase().includes(query));

  if (filtered.length === 0) {
    dom.sidebarNovelsList.innerHTML = '<p class="empty-hint">Không tìm thấy truyện</p>';
    return;
  }

  dom.sidebarNovelsList.innerHTML = filtered.map(n => `
    <div class="bm-item" data-novel-id="${n.id}">
      <span class="bm-title" title="${n.title}">📚 ${n.title}</span>
      <span class="novel-card-meta" style="font-size: 10px; opacity: 0.7;">${n.chapterCount} Ch.</span>
    </div>
  `).join('');
}

function showNovelDetail(novelId) {
  const novel = state.libraryNovels.find(n => n.id === novelId);
  if (!novel) return;

  state.selectedNovel = novel;
  state.selectedChapter = null;
  saveLibrarySession(0);
  dom.libraryDashboard.style.display = 'none';
  dom.libraryDetail.style.display = 'block';

  const lastReadNum = state.libraryProgress[novel.id] || 0;
  const gradientClass = `novel-cover-gradient-${(state.libraryNovels.indexOf(novel) % 6) + 1}`;
  const firstLetter = novel.title.charAt(0).toUpperCase();

  dom.detailHeaderCard.innerHTML = `
    <div class="detail-cover-preview ${gradientClass}">
      ${firstLetter}
    </div>
    <div class="detail-info-block">
      <div>
        <h2 class="detail-title">${novel.title}</h2>
        <div class="detail-meta-text">
          📁 Thư mục: Novel/${novel.dir}<br>
          📖 Tổng số: ${novel.chapterCount} chương<br>
          ${lastReadNum > 0 ? `🔖 Đã đọc đến: Chương ${lastReadNum}` : '🆕 Chưa bắt đầu đọc'}
        </div>
      </div>
      <button class="btn-read-continue" id="btnContinueRead">
        <span>${lastReadNum > 0 ? '▶️ Đọc tiếp' : '📖 Bắt đầu đọc'}</span>
      </button>
    </div>
  `;

  document.getElementById('btnContinueRead').addEventListener('click', () => {
    const nextChapNum = lastReadNum > 0 ? lastReadNum : 1;
    const chapter = novel.chapters.find(c => c.num === nextChapNum) || novel.chapters[0];
    if (chapter) {
      readLibraryChapter(novel, chapter);
    }
  });

  renderChapterList(novel);
  dom.chapterSearchInput.value = '';
  dom.readerArea.scrollTop = 0;
}

function renderChapterList(novel, filter = '') {
  const query = filter.toLowerCase().trim();
  const filtered = novel.chapters.filter(c =>
    c.title.toLowerCase().includes(query) ||
    String(c.num).includes(query)
  );

  if (filtered.length === 0) {
    dom.detailChaptersList.innerHTML = '<p class="empty-hint">Không tìm thấy chương</p>';
    return;
  }

  const lastReadNum = state.libraryProgress[novel.id] || 0;

  dom.detailChaptersList.innerHTML = filtered.map(c => `
    <div class="chapter-item" data-num="${c.num}">
      <span class="chapter-item-title">${c.title}</span>
      ${c.num <= lastReadNum && lastReadNum > 0 ? `
        <span class="chapter-item-read-badge">✓ Đã đọc</span>
      ` : ''}
    </div>
  `).join('');
}

async function readLibraryChapter(novel, chapter, options = {}) {
  state.selectedNovel = novel;
  state.selectedChapter = chapter;
  state.currentUrl = `offline://${novel.id}/${chapter.num}`;

  hideAll();
  dom.translationContent.style.display = 'block';

  dom.libBackBtn.style.display = 'flex';
  dom.openSourceBtn.style.display = 'none';
  if (dom.glossaryBtn) dom.glossaryBtn.style.display = 'none';
  dom.translateBtn.style.display = 'none';

  dom.novelTitle.textContent = novel.title;
  dom.chapterNum.textContent = chapter.title;

  setLoading(true, 'Đang đọc chương từ ổ đĩa...');

  const filePath = `Novel/${encodeURIComponent(novel.dir)}/${encodeURIComponent(chapter.file)}`;

  try {
    const res = await fetch(filePath);
    if (!res.ok) throw new Error(`HTTP ${res.status}: Không thể đọc file chương.`);
    const text = await res.text();

    setLoading(false);

    state.libraryProgress[novel.id] = chapter.num;
    store.set(STORAGE.LIB_PROGRESS, state.libraryProgress);
    saveLibrarySession(options.scrollRatio || 0);

    dom.chapterHeader.innerHTML = `
      <div>Thư viện Offline &bull; ${novel.title}</div>
      <h1>${chapter.title}</h1>
    `;

    const paragraphs = text
      .split(/\n\s*\n/)
      .map(p => p.trim())
      .filter(p => p.length > 0);

    const html = paragraphs.length > 0
      ? paragraphs.map(p => `<p>${escHtml(p)}</p>`).join('')
      : `<p>${escHtml(text)}</p>`;

    dom.chapterBody.innerHTML = html;
    dom.chapterEnd.style.display = 'block';

    updateLibraryNavButtons();
    restoreScrollRatio(options.scrollRatio || 0);
    closeSidebar();

    renderLibraryGrid();
    renderSidebarNovels();

  } catch (e) {
    setLoading(false);
    showError('Lỗi đọc chương', `Không thể tải nội dung tệp tin chương truyện.\nLỗi: ${e.message}`);
  }
}

function updateLibraryNavButtons() {
  if (!state.selectedNovel || !state.selectedChapter) return;
  const novel = state.selectedNovel;
  const currentNum = state.selectedChapter.num;

  const idx = novel.chapters.findIndex(c => c.num === currentNum);
  if (idx === -1) {
    dom.prevBtn.disabled = true;
    dom.nextBtn.disabled = true;
    dom.navChapterLabel.textContent = '—';
    return;
  }

  dom.prevBtn.disabled = idx === 0;
  dom.nextBtn.disabled = idx === novel.chapters.length - 1;
  dom.navChapterLabel.textContent = `Chương ${currentNum}/${novel.chapters.length}`;
}

function switchTab(tab, options = {}) {
  state.activeTab = tab;
  store.set(STORAGE.ACTIVE_TAB, tab);

  dom.tabOnline.classList.toggle('active', tab === 'online');
  dom.tabLibrary.classList.toggle('active', tab === 'library');

  dom.onlineTabContent.style.display = tab === 'online' ? 'block' : 'none';
  dom.libraryTabContent.style.display = tab === 'library' ? 'block' : 'none';

  if (tab === 'online') {
    dom.libraryView.style.display = 'none';
    dom.libBackBtn.style.display = 'none';
    dom.openSourceBtn.style.display = 'flex';
    if (dom.glossaryBtn) dom.glossaryBtn.style.display = 'flex';
    dom.translateBtn.style.display = 'flex';

    if (state.currentUrl.startsWith('offline://')) {
      const lastOnline = store.get(STORAGE.LAST_ONLINE_SESSION, null);
      state.currentUrl = lastOnline?.url || store.get(STORAGE.LAST_URL, DEFAULT_URL);
      state.activeNovelId = getNovelIdentity(state.currentUrl, state.bookTitle);
      updateGlossaryBadge();
    }

    hideAll();
    if (state.translatedText) {
      const savedRatio = store.get(STORAGE.LAST_ONLINE_SESSION, null)?.scrollRatio || 0;
      renderOnlineChapterHeader();
      showTranslation(state.translatedText, state.detectedLang || 'jp', { scrollRatio: savedRatio });
    } else if (state.rawText) {
      renderOnlineChapterHeader();
      dom.translationContent.style.display = 'block';
    } else {
      renderOnlineChapterHeader();
      dom.welcomeScreen.style.display = 'flex';
    }
  } else {
    dom.openSourceBtn.style.display = 'none';
    if (dom.glossaryBtn) dom.glossaryBtn.style.display = 'none';
    dom.translateBtn.style.display = 'none';

    if (options.skipAutoReload) return;

    if (state.selectedChapter && state.selectedNovel) {
      const savedLibRatio = store.get(STORAGE.LAST_LIB_SESSION, null)?.scrollRatio || 0;
      readLibraryChapter(state.selectedNovel, state.selectedChapter, { scrollRatio: savedLibRatio });
    } else {
      hideAll();
      dom.libraryView.style.display = 'block';
      dom.libBackBtn.style.display = 'none';
      if (state.selectedNovel) {
        dom.libraryDashboard.style.display = 'none';
        dom.libraryDetail.style.display = 'block';
      } else {
        dom.libraryDashboard.style.display = 'block';
        dom.libraryDetail.style.display = 'none';
      }
    }
  }
}

function showLibraryDashboard() {
  state.selectedNovel = null;
  state.selectedChapter = null;
  saveLibrarySession(0);

  hideAll();
  dom.libraryView.style.display = 'block';
  dom.libraryDashboard.style.display = 'block';
  dom.libraryDetail.style.display = 'none';
  dom.libBackBtn.style.display = 'none';

  dom.novelTitle.textContent = 'Thư viện Novel';
  dom.chapterNum.textContent = '';

  dom.prevBtn.disabled = true;
  dom.nextBtn.disabled = true;
  dom.navChapterLabel.textContent = '—';
}

// ===== START =====
document.addEventListener('DOMContentLoaded', init);
