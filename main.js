// Official domains from the site's own homeward config (/site-settings,
// site.homeward.config, updated 2026-11-27): permanent + overseas + backups.
// If the API domain rotates, the module re-discovers it from the permanent
// address homepage instead of dying with the hard-coded one.
const PERMANENT_URL = "https://2048ai1.com";
const SITE_URLS = [
  "https://2048ai1.com",
  "https://2048ai2.com",
  "https://2048ai.vip",
  "https://2048ai.xyz",
  "https://2048ai3.com",
  "https://2048ai4.com",
  "https://2048ai5.com",
  "https://2048dj01.com",
  "https://mdcmai5.xyz",
];
let API = "https://mdaiapi.2346dv1m.work/api/v1";
let apiChecked = false;
// Prefer img./acfan. mirrors for covers (same path works on multiple CDNs)
const CDN = "https://acfan.ymkizv84.work/";
const CDN_FALLBACKS = [
  "https://acfan.ymkizv84.work/",
  "https://madou.ymkizv84.work/",
  "https://img.ymkizv84.work/",
  "https://cdn.ymkizv84.work/",
];
const M3U8_PROXY = "https://gwbe.jw5cqzrc.work/api/resource-pool/m3u8/decode/by/path";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

// type: home | category | drama (AI短剧 only)
const CATS = [
  { id: "latest", name: "最近更新", type: "home" },
  { id: "drama", name: "AI短剧", type: "drama" },
  { id: "27", name: "每日更新", type: "category" },
  { id: "1", name: "国产自拍", type: "category" },
  { id: "21", name: "反差母狗", type: "category" },
  { id: "4", name: "探花大神", type: "category" },
  { id: "7", name: "91大神", type: "category" },
  { id: "6", name: "麻豆原创AI", type: "category" },
  { id: "10", name: "麻豆x性吧原创", type: "category" },
  { id: "9", name: "麻豆传媒", type: "category" },
  { id: "13", name: "清纯少女", type: "category" },
  { id: "22", name: "白虎嫩妹", type: "category" },
  { id: "18", name: "白虎少女", type: "category" },
  { id: "23", name: "家庭乱伦", type: "category" },
  { id: "24", name: "熟女偷情", type: "category" },
  { id: "17", name: "媚黑母狗", type: "category" },
  { id: "14", name: "重口调教", type: "category" },
  { id: "20", name: "破解偷拍", type: "category" },
  { id: "19", name: "黑料吃瓜", type: "category" },
  { id: "15", name: "直播大秀", type: "category" },
  { id: "16", name: "网红主播", type: "category" },
  { id: "25", name: "网黄原创", type: "category" },
  { id: "2", name: "AV中文字幕", type: "category" },
  { id: "8", name: "AV无码流出", type: "category" },
  { id: "28", name: "世界杯专栏", type: "category" },
];


// Short-drama libraries from the official release page (2048 短剧联盟):
// 2048短剧 H5 (2048crdj01/04.com, APP lines 2048dj2/04/08.com + 2048jd.com),
// 芒果短剧 (2048yc.com), 闲鱼短剧 (xyai01/02.com). Same redreels API shape,
// different tenants/libraries, so each gets its own category set.
const RR_TENANTS = [
  {
    key: "dj",
    name: "2048短剧",
    bases: [
      "https://api.jgdj800.com",
      "https://2048crdj01.com/api/hongguo",
      "https://2048crdj04.com/api/hongguo",
    ],
    ref: "https://2048crdj01.com/",
    originalName: "2048原创",
  },
  {
    key: "mg",
    name: "芒果短剧",
    bases: ["https://2048yc.com/api/hongguo"],
    ref: "https://2048yc.com/",
    originalName: "2048原创",
  },
  {
    key: "xy",
    name: "闲鱼短剧",
    bases: ["https://xyapi.fqpgiryj.work"],
    ref: "https://xyai01.com/",
    originalName: "闲鱼原创",
  },
];
const RR_PRIMARY = [
  ["881508170300000001", null], // originalName per tenant
  ["2094412491775483904", "AI漫剧"],
  ["2094411500967632896", "魔改短剧"],
  ["2094412205709058048", "绿色短剧"],
  ["2103105593841885184", "少女"],
  ["2094412456582963200", "乱伦"],
  ["2094411945580634112", "动漫"],
  ["2094412529358331904", "传媒"],
  ["2094412423171137536", "黑料"],
];
for (let ti = 0; ti < RR_TENANTS.length; ti++) {
  const t = RR_TENANTS[ti];
  CATS.push({ id: "rr:" + t.key + ":latest", name: t.name + "·最新", type: "rr", tenant: t.key, primary: "" });
  for (let ci = 0; ci < RR_PRIMARY.length; ci++) {
    CATS.push({
      id: "rr:" + t.key + ":" + RR_PRIMARY[ci][0],
      name: t.name + "·" + (RR_PRIMARY[ci][1] || t.originalName),
      type: "rr",
      tenant: t.key,
      primary: RR_PRIMARY[ci][0],
    });
  }
}

function headers() {
  return {
    "User-Agent": UA,
    Accept: "application/json, text/plain, */*",
    Referer: PERMANENT_URL + "/",
    Origin: PERMANENT_URL,
    "X-Visitor-Id": "guoapp-ai2048",
  };
}

function fetchText(url) {
  const res = host.fetch({
    url: url,
    method: "GET",
    headers: { "User-Agent": UA, Accept: "text/html,application/javascript,*/*" },
    timeoutMs: 15000,
  });
  if (res.status < 200 || res.status >= 300) throw new Error("HTTP " + res.status);
  return String(res.body || "");
}

/** API domain rotated? Re-discover it from a live site domain: homepage ->
 *  /assets/index-*.js -> the https://.../api/v1 baked into the bundle.
 *  Also refresh the site list from /site-settings homeward config. */
function rediscoverApi() {
  for (let i = 0; i < SITE_URLS.length; i++) {
    try {
      const html = fetchText(SITE_URLS[i] + "/");
      const m = html.match(/\/assets\/index-[A-Za-z0-9_-]+\.js/);
      if (!m) continue;
      const js = fetchText(SITE_URLS[i] + m[0]);
      const api = js.match(/https:\/\/[a-zA-Z0-9.-]+\/api\/v1/);
      if (api) {
        API = api[0];
        return true;
      }
    } catch (e) { /* try next domain */ }
  }
  return false;
}

function getJson(path) {
  const url = path.indexOf("http") === 0 ? path : API + path;
  let res;
  try {
    res = host.fetch({
      url: url,
      method: "GET",
      headers: headers(),
      timeoutMs: 15000,
    });
  } catch (e) {
    // network-level failure: maybe the API domain moved; rediscover once
    if (!apiChecked && path.indexOf("http") !== 0) {
      apiChecked = true;
      if (rediscoverApi()) return getJson(path);
    }
    throw e;
  }
  if ((res.status === 404 || res.status >= 500) && !apiChecked && path.indexOf("http") !== 0) {
    apiChecked = true;
    if (rediscoverApi()) return getJson(path);
  }
  if (res.status < 200 || res.status >= 300) {
    throw new Error("HTTP " + res.status + " " + path);
  }
  let body;
  try {
    body = JSON.parse(res.body);
  } catch (e) {
    throw new Error("非 JSON: " + path);
  }
  if (body && body.code !== 200 && body.code !== undefined) {
    throw new Error(body.message || "接口错误 " + body.code);
  }
  return body && body.data !== undefined ? body.data : body;
}

function absMedia(u) {
  if (!u) return "";
  u = String(u).trim();
  if (u.indexOf("//") === 0) u = "https:" + u;
  if (u.indexOf("http") === 0) return u;
  return "https://madou.ymkizv84.work/" + u.replace(/^\//, "");
}

/** Most video covers are XOR-obfuscated on CDN; must use site image proxy.
 *  Drama covers under hr-ai/ are XOR-obfuscated too (first 100 bytes, key
 *  "2020-zq3-888"); they go out as direct URLs and the app decrypts them
 *  via coverDecrypt below (api 2). Without that they never load. */
function coverOf(raw) {
  raw = String(raw || "").trim();
  if (!raw) return "";
  if (raw.indexOf("//") === 0) raw = "https:" + raw;
  let path = raw.replace(/^https?:\/\/[^/]+\//, "").replace(/^\//, "");
  // plain AI/drama covers
  if (/^hr-ai\//i.test(path)) {
    if (/^https?:\/\//i.test(raw)) return raw;
    return "https://madou.ymkizv84.work/" + path;
  }
  // everything else (jhimage/image/spf/spc/spb/jpd/...) goes through decrypt proxy
  if (path) {
    return API + "/image/proxy?path=" + encodeURIComponent(path) + "&size=original";
  }
  return raw;
}

/** Convert raw videoUrl (full or relative jpd/jpe/... m3u8) to playable proxy URL.
 *  Mirror site player: relative CDN keys and most m3u8 go through decode endpoint
 *  so the returned playlist has fresh signed segment URLs. */
function toPlayUrl(raw) {
  if (!raw) return "";
  raw = String(raw).trim();
  // already a decode/proxy address — keep as-is
  if (raw.indexOf("m3u8/decode/by/path") >= 0 || raw.indexOf("/m3u8/proxy") >= 0) return raw;

  let path = raw;
  // strip host to get relative path
  path = path.replace(/^https?:\/\/[^/]+\//, "");
  path = path.replace(/^\//, "");
  // drop query from path when deciding / encoding the key
  const pathNoQuery = path.split("?")[0];

  // non-playlist (mp4 etc.): absolute as-is, relative -> CDN
  if (!/\.m3u8$/i.test(pathNoQuery)) {
    return /^https?:\/\//i.test(raw) ? raw : absMedia(raw);
  }

  // short-drama preview uses API-side proxy
  if (/^short-drama-preview\//i.test(pathNoQuery)) {
    return API + "/m3u8/proxy?path=" + encodeURIComponent(pathNoQuery);
  }

  // Absolute URL that is already outside the usual jpd/jpg key space (or has
  // its own query) — use directly, same as site player.
  const absolute = /^https?:\/\//i.test(raw);
  if (absolute && (!/^(jpd|jpg)\//i.test(pathNoQuery) || raw.indexOf("?") >= 0)) {
    // still proxy common encrypted prefixes even if absolute
    if (/^(jpd|jpe|jpg|jpb|jpc|jpf|spg)\//i.test(pathNoQuery)) {
      return M3U8_PROXY + "?path=" + encodeURIComponent(pathNoQuery);
    }
    return raw;
  }

  // relative or jpd/jpg-style keys → decode endpoint (fresh signed segments)
  if (/^(jpd|jpe|jpg|jpb|jpc|jpf|spg)\//i.test(pathNoQuery) || /\.m3u8$/i.test(pathNoQuery)) {
    return M3U8_PROXY + "?path=" + encodeURIComponent(pathNoQuery);
  }
  return absMedia(raw);
}

function findCat(id) {
  id = String(id || "latest");
  for (let i = 0; i < CATS.length; i++) {
    if (CATS[i].id === id) return CATS[i];
  }
  return null;
}

function itemToDrama(raw) {
  if (!raw || raw.id == null) return null;
  const sourceId = String(raw.id);
  const ct = raw.contentType || (raw.episodeCount > 0 ? "drama" : "video");
  // prefix sourceId with type so detail can distinguish
  const key = ct + ":" + sourceId;
  const title = String(raw.title || "").trim();
  if (!title) return null;

  const drama = {
    id: host.dramaId(key),
    source: host.source,
    sourceId: key,
    title: title,
    name: title,
  };
  if (raw.coverUrl) {
    const c = coverOf(raw.coverUrl);
    if (c) drama.cover = c;
  }
  if (raw.description) {
    drama.intro = String(raw.description);
    drama.desc = String(raw.description);
  }
  const eps = Number(raw.episodeCount);
  if (eps > 0) drama.totalEpisode = eps;
  else if (ct === "video") drama.totalEpisode = 1;
  if (raw.rating != null && Number(raw.rating) > 0) drama.score = String(raw.rating);
  if (raw.viewCount != null) drama.heat = String(raw.viewCount);
  if (raw.completed === true) drama.releaseStatus = "finished";
  else if (raw.completed === false) drama.releaseStatus = "ongoing";
  if (raw.categoryName) drama.categoryName = String(raw.categoryName);
  return drama;
}

function searchApi(page, query, categoryId, contentType, sortBy) {
  page = Math.max(1, page | 0);
  let path =
    "/search?productId=1&page=" +
    page +
    "&size=24&contentType=" +
    encodeURIComponent(contentType || "all") +
    "&sortBy=" +
    encodeURIComponent(sortBy || "latest");
  if (query) path += "&q=" + encodeURIComponent(query);
  else path += "&q=";
  if (categoryId) path += "&categoryId=" + encodeURIComponent(categoryId);
  const data = getJson(path);
  const rows = (data && data.items) || [];
  const items = [];
  for (let i = 0; i < rows.length; i++) {
    const d = itemToDrama(rows[i]);
    if (d) items.push(d);
  }
  // hasMore: if we got a full page, assume more
  return { items: items, hasMore: rows.length >= 24 };
}


/** Called by the app when a cover fails to load.
 *  Drama covers under hr-ai/ are XOR-obfuscated; the app cannot decode them.
 *  Fall back to the first episode's video cover (via image/proxy, already decrypted).
 */
function coverAddress(drama, sourceId) {
  const raw = String(sourceId || (drama && drama.sourceId) || "").trim();
  let type = "video";
  let id = raw;
  const colon = raw.indexOf(":");
  if (colon > 0) {
    type = raw.slice(0, colon);
    id = raw.slice(colon + 1);
  }
  // also accept v-/d- style from older modules
  const match = /^([vd])-(\d+)$/.exec(raw);
  if (match) {
    type = match[1] === "d" ? "drama" : "video";
    id = match[2];
  }
  try {
    if (type === "rr") {
      const rest = id.split(":");
      const tenant = rrTenant(rest[0]);
      if (!tenant || !rest[1]) return "";
      const data = rrRequest(tenant, "/redreels/app/dramas/" + encodeURIComponent(rest[1]));
      return (data && data.coverUrl) || "";
    }
    if (type === "video" || type === "v") {
      const data = getJson("/videos/" + encodeURIComponent(id));
      return coverOf(data && data.coverUrl);
    }
    const data = getJson("/short-dramas/" + encodeURIComponent(id) + "?productId=1");
    const eps = (data && data.episodes) || [];
    eps.sort(function (a, b) {
      return (Number(a.episodeNo) || 0) - (Number(b.episodeNo) || 0);
    });
    for (let i = 0; i < eps.length; i++) {
      if (!eps[i].videoId) continue;
      try {
        const video = getJson("/videos/" + encodeURIComponent(eps[i].videoId));
        const c = coverOf(video && video.coverUrl);
        if (c) return c;
      } catch (e) { /* try next */ }
    }
    // last resort: drama's own cover (may still be blank)
    return coverOf(data && data.coverUrl);
  } catch (e) {
    return "";
  }
}


function rrTenant(key) {
  for (let i = 0; i < RR_TENANTS.length; i++) {
    if (RR_TENANTS[i].key === key) return RR_TENANTS[i];
  }
  return null;
}

const rrTokens = {};

function rrRequest(tenant, path, opts) {
  opts = opts || {};
  let lastErr = null;
  for (let i = 0; i < tenant.bases.length; i++) {
    try {
      const headers = {
        "User-Agent": UA,
        Accept: "application/json, text/plain, */*",
        Referer: tenant.ref,
        Origin: tenant.ref.replace(/\/$/, ""),
      };
      if (opts.token) headers.Authorization = "Bearer " + opts.token;
      if (opts.body) headers["Content-Type"] = "application/json;charset=UTF-8";
      const res = host.fetch({
        url: tenant.bases[i] + path,
        method: opts.body ? "POST" : "GET",
        headers: headers,
        body: opts.body || undefined,
        timeoutMs: 15000,
      });
      const body = JSON.parse(res.body);
      if (body && body.code === 200) return body.data;
      lastErr = new Error((body && body.msg) || "接口错误 " + (body && body.code));
      if (body && body.code === 401 && opts.token) {
        delete rrTokens[tenant.key];
      }
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error("短剧接口不可用");
}

function rrToken(tenant) {
  if (rrTokens[tenant.key]) return rrTokens[tenant.key];
  const data = rrRequest(tenant, "/redreels/app/auth/login", {
    body: JSON.stringify({
      grantType: "guest",
      deviceIdentifier: "guoapp-ai2048",
      platform: "H5_MOBILE",
      appVersion: "0.1.4",
      deviceName: "guoapp",
      channelCode: "",
      clientId: "hongguo-h5",
    }),
  });
  if (!data || !data.accessToken) throw new Error("游客登录失败");
  rrTokens[tenant.key] = data.accessToken;
  return data.accessToken;
}

function rrItemToDrama(tenant, raw) {
  if (!raw || !raw.dramaId || !raw.title) return null;
  const key = "rr:" + tenant.key + ":" + raw.dramaId;
  const drama = {
    id: host.dramaId(key),
    source: host.source,
    sourceId: key,
    title: String(raw.title),
    name: String(raw.title),
  };
  if (raw.coverUrl) drama.cover = String(raw.coverUrl);
  if (raw.summary) {
    drama.intro = String(raw.summary);
    drama.desc = String(raw.summary);
  }
  const eps = Number(raw.episodeCount || raw.totalEpisodes);
  if (eps > 0) drama.totalEpisode = eps;
  if (raw.score != null && Number(raw.score) > 0) drama.score = String(raw.score);
  if (raw.heat != null) drama.heat = String(raw.heat);
  drama.categoryName = tenant.name + (raw.primaryCategoryName ? "·" + raw.primaryCategoryName : "");
  if (raw.completionStatus === "COMPLETED") drama.releaseStatus = "finished";
  else if (raw.completionStatus) drama.releaseStatus = "ongoing";
  return drama;
}

function rrCatalog(tenant, primary, page) {
  let path = "/redreels/app/contents?pageNum=" + page + "&pageSize=24";
  if (primary) path += "&primaryCategoryId=" + encodeURIComponent(primary);
  const data = rrRequest(tenant, path);
  const rows = (data && data.rows) || [];
  const items = [];
  for (let i = 0; i < rows.length; i++) {
    const d = rrItemToDrama(tenant, rows[i]);
    if (d) items.push(d);
  }
  return { items: items, hasMore: rows.length >= 24 };
}

function rrSearch(tenant, query) {
  const data = rrRequest(
    tenant,
    "/redreels/app/search/contents?keyword=" +
      encodeURIComponent(query) +
      "&pageNum=1&pageSize=24&sort=COMPREHENSIVE"
  );
  const rows = (data && data.rows) || [];
  const items = [];
  for (let i = 0; i < rows.length; i++) {
    const d = rrItemToDrama(tenant, rows[i]);
    if (d) items.push(d);
  }
  return items;
}

function rrSearchAll(query) {
  const items = [];
  const used = {};
  for (let i = 0; i < RR_TENANTS.length; i++) {
    try {
      const found = rrSearch(RR_TENANTS[i], query);
      for (let j = 0; j < found.length; j++) {
        if (!used[found[j].sourceId]) {
          used[found[j].sourceId] = true;
          items.push(found[j]);
        }
      }
    } catch (e) { /* one tenant down should not kill search */ }
  }
  return items;
}

function rrDetail(tenant, dramaId, sourceId) {
  const data = rrRequest(tenant, "/redreels/app/dramas/" + encodeURIComponent(dramaId));
  if (!data || !data.dramaId) throw new Error("内容不存在");
  const drama = rrItemToDrama(tenant, data);
  const eps = rrRequest(tenant, "/redreels/app/dramas/" + encodeURIComponent(dramaId) + "/episodes") || [];
  const chapters = [];
  for (let i = 0; i < eps.length; i++) {
    const ep = eps[i];
    const no = Number(ep.episodeNumber) || i + 1;
    const member = ep.memberOnly === true || ep.accessType === "MEMBER";
    chapters.push({
      id: host.chapterId(sourceId, String(no)),
      source: host.source,
      title: "第 " + no + " 集" + (member ? "（会员试看）" : ""),
      currentEpisode: no,
      videoUrl: "rr-ep:" + tenant.key + ":" + ep.episodeId,
      pageUrl: "rr-ep:" + tenant.key + ":" + ep.episodeId,
    });
  }
  if (chapters.length && !drama.totalEpisode) drama.totalEpisode = chapters.length;
  return { drama: drama, chapters: chapters };
}

function rrPlayUrl(tenant, episodeId) {
  let data;
  try {
    data = rrRequest(tenant, "/redreels/app/dramas/episodes/" + encodeURIComponent(episodeId) + "/playback", {
      token: rrToken(tenant),
    });
  } catch (e) {
    // token may have expired; one fresh guest login and retry
    delete rrTokens[tenant.key];
    data = rrRequest(tenant, "/redreels/app/dramas/episodes/" + encodeURIComponent(episodeId) + "/playback", {
      token: rrToken(tenant),
    });
  }
  if (!data || !data.playUrl) throw new Error("未找到播放地址");
  return {
    url: String(data.playUrl),
    referer: tenant.ref,
    headers: { Referer: tenant.ref, "User-Agent": UA },
  };
}

/** hr-ai/ covers (2048网站短剧 + 三个短剧库) are not plain images: the
 *  first 100 bytes are XORed with the repeating key "2020-zq3-888"
 *  (verified against jpg/webp/png samples from all four libraries).
 *  Video covers already come decrypted through the site image proxy. */
function coverDecrypt(address) {
  const u = String(address || "");
  if (!/\/hr-ai\//i.test(u)) return null;
  return { type: "xor", key: "323032302d7a71332d383838", limit: 100 };
}

module.exports = {
  coverAddress: coverAddress,
  coverDecrypt: coverDecrypt,
  validCategory: function (category) {
    if (!category || category === "" || category === "latest") return true;
    return !!findCat(category);
  },

  categories: function () {
    return CATS.map(function (c) {
      return { id: c.id, name: c.name };
    });
  },

  catalogPage: function (page, category) {
    page = Math.max(1, parseInt(page, 10) || 1);
    category = String(category || "latest");
    const cat = findCat(category);
    if (!cat && category !== "latest" && category !== "") {
      throw new Error("没有分类 " + category);
    }
    if (!cat || cat.type === "home") {
      return searchApi(page, "", null, "all", "latest");
    }
    if (cat.type === "drama") {
      return searchApi(page, "", null, "drama", "latest");
    }
    if (cat.type === "rr") {
      return rrCatalog(rrTenant(cat.tenant), cat.primary, page);
    }
    return searchApi(page, "", cat.id, "all", "latest");
  },

  search: function (page, query) {
    page = Math.max(1, parseInt(page, 10) || 1);
    query = String(query || "").trim();
    if (!query) return { items: [], hasMore: false };
    const exact = searchApi(page, query, null, "all", "relevance");
    if (page > 1) return exact;
    const rrItems = rrSearchAll(query);
    if (exact.items.length || rrItems.length) {
      return {
        items: rrItems.concat(exact.items).slice(0, 48),
        hasMore: exact.hasMore,
      };
    }
    // Site search is exact-substring only: a remembered title with an extra
    // 的/space/第X集 (e.g. 红灯区的爱情 vs 红灯区爱情故事) finds nothing.
    // Fall back through cleaned/shortened variants and merge, longest first.
    const variants = [];
    const seen = {};
    function addVariant(v) {
      v = String(v || "").trim();
      if (v.length >= 2 && v !== query && !seen[v]) {
        seen[v] = true;
        variants.push(v);
      }
    }
    const noEp = query.replace(/第\s*\d+\s*[集话期]/g, " ").trim();
    addVariant(noEp);
    addVariant(noEp.replace(/[\s·・\-—_《》「」『』【】\[\]()（）:：,，.。!！?？'"“”‘’]/g, ""));
    addVariant(noEp.replace(/[\s·・\-—_《》「」『』【】\[\]()（）:：,，.。!！?？'"“”‘’的了之]/g, ""));
    const tokens = noEp.split(/[\s·・\-—_/]+/).filter(function (t) { return t.length >= 2; });
    tokens.sort(function (a, b) { return b.length - a.length; });
    tokens.forEach(addVariant);
    const compact = noEp.replace(/[\s的了之]/g, "");
    const minLen = compact.length >= 5 ? 3 : 2;
    for (let len = compact.length - 1; len >= minLen; len--) addVariant(compact.slice(0, len));
    const merged = [];
    const used = {};
    for (let i = 0; i < variants.length && merged.length < 24; i++) {
      let r;
      try {
        r = searchApi(1, variants[i], null, "all", "relevance");
      } catch (e) {
        continue;
      }
      for (let j = 0; j < r.items.length; j++) {
        const key = r.items[j].sourceId;
        if (!used[key]) {
          used[key] = true;
          merged.push(r.items[j]);
        }
      }
      // a variant that hits is close enough; shorter ones only add noise
      if (merged.length) break;
    }
    // short-drama tenants get the same fuzzy treatment, ranked first
    for (let i = 0; i < variants.length; i++) {
      const found = rrSearchAll(variants[i]);
      if (found.length) {
        return { items: found.concat(merged).slice(0, 24), hasMore: false };
      }
    }
    return { items: merged.slice(0, 24), hasMore: false };
  },

  detail: function (sourceId) {
    sourceId = String(sourceId || "").trim();
    if (!sourceId) throw new Error("剧集 ID 为空");

    let type = "video";
    let id = sourceId;
    const colon = sourceId.indexOf(":");
    if (colon > 0) {
      type = sourceId.slice(0, colon);
      id = sourceId.slice(colon + 1);
    }

    if (type === "rr") {
      const rest = id.split(":");
      const tenant = rrTenant(rest[0]);
      if (!tenant || !rest[1]) throw new Error("内容不存在");
      return rrDetail(tenant, rest[1], sourceId);
    }

    if (type === "drama") {
      const data = getJson("/short-dramas/" + encodeURIComponent(id) + "?productId=1");
      if (!data || data.id == null) throw new Error("内容不存在");
      const drama = itemToDrama({
        id: data.id,
        contentType: "drama",
        title: data.title,
        coverUrl: data.coverUrl,
        description: data.description,
        episodeCount: data.episodeCount,
        rating: data.rating,
        viewCount: data.heatCount || data.viewCount,
        completed: data.completed,
      });

      // Prefer first episode video cover: hr-ai/ drama covers are XOR-obfuscated
      try {
        const epsForCover = Array.isArray(data.episodes) ? data.episodes.slice() : [];
        epsForCover.sort(function (a, b) {
          return (Number(a.episodeNo) || 0) - (Number(b.episodeNo) || 0);
        });
        if (epsForCover.length && epsForCover[0].videoId) {
          const video = getJson("/videos/" + encodeURIComponent(epsForCover[0].videoId));
          const c = coverOf(video && video.coverUrl);
          if (c) drama.cover = c;
        }
      } catch (e) { /* keep drama cover */ }

      const chapters = [];
      const eps = Array.isArray(data.episodes) ? data.episodes : [];
      for (let i = 0; i < eps.length; i++) {
        const ep = eps[i];
        const no = Number(ep.episodeNo) || i + 1;
        chapters.push({
          id: host.chapterId(sourceId, String(no)),
          source: host.source,
          title: ep.title || "第 " + no + " 集",
          currentEpisode: no,
          // stash play url in pageUrl for resolveMedia
          videoUrl: ep.videoUrl || "",
          pageUrl: ep.videoUrl || "",
        });
      }
      if (chapters.length === 0) {
        const total = Number(data.episodeCount) || 1;
        for (let n = 1; n <= total; n++) {
          chapters.push({
            id: host.chapterId(sourceId, String(n)),
            source: host.source,
            title: "第 " + n + " 集",
            currentEpisode: n,
          });
        }
      }
      if (chapters.length && !drama.totalEpisode) drama.totalEpisode = chapters.length;
      return { drama: drama, chapters: chapters };
    }

    // single video
    const data = getJson("/videos/" + encodeURIComponent(id));
    if (!data || data.id == null) throw new Error("内容不存在");
    const drama = itemToDrama({
      id: data.id,
      contentType: "video",
      title: data.title,
      coverUrl: data.coverUrl,
      description: data.description,
      episodeCount: 1,
      rating: data.rating,
      viewCount: data.viewCount,
      categoryName: data.categoryName,
    });
    const chapters = [
      {
        id: host.chapterId(sourceId, "1"),
        source: host.source,
        title: "正片",
        currentEpisode: 1,
        videoUrl: data.videoUrl || "",
        pageUrl: data.videoUrl || "",
      },
    ];
    return { drama: drama, chapters: chapters };
  },

  resolveMedia: function (task) {
    const chapter = task && task.chapter;
    let sourceId = "";
    if (task && task.dramaId) {
      const parts = String(task.dramaId).split(":");
      // dramaId format: module:type:id, module:rr:tenant:id, or module:id
      if (parts.length >= 4 && parts[1] === "rr") sourceId = parts.slice(1).join(":");
      else if (parts.length >= 3) sourceId = parts[1] + ":" + parts[2];
      else sourceId = parts[parts.length - 1];
    }
    let ep = 1;
    if (chapter) {
      if (chapter.currentEpisode != null) ep = parseInt(chapter.currentEpisode, 10) || 1;
      else if (chapter.id) {
        const p = String(chapter.id).split(":");
        ep = parseInt(p[p.length - 1], 10) || 1;
      }
    }
    if (task && task.index != null) ep = parseInt(task.index, 10) || ep;

    // Prefer raw url stored on chapter; always run through toPlayUrl at play
    // time so decode returns a freshly signed segment list (less stutter).
    // Guard: if the chapter belongs to a different drama than the task
    // (stale chapter carried over from the previously opened drama), ignore
    // its stored url and resolve from dramaId + episode below instead.
    // Chapter ids are "<dramaId>:<episodeNo>".
    let chapterMatches = true;
    if (chapter && chapter.id && task && task.dramaId) {
      chapterMatches = String(chapter.id).indexOf(String(task.dramaId) + ":") === 0;
    }
    if (!chapterMatches && !(task && task.index != null)) ep = 1;
    if (chapter && chapterMatches) {
      const stored = chapter.videoUrl || chapter.pageUrl || "";
      if (stored && stored.indexOf("rr-ep:") === 0) {
        const parts = stored.split(":");
        const tenant = rrTenant(parts[1]);
        if (!tenant || !parts[2]) throw new Error("未找到播放地址");
        return rrPlayUrl(tenant, parts[2]);
      }
      if (stored) {
        return {
          url: toPlayUrl(stored),
          referer: PERMANENT_URL + "/",
          headers: { Referer: PERMANENT_URL + "/", "User-Agent": UA },
        };
      }
    }

    if (!sourceId) throw new Error("缺少作品 ID");

    let type = "video";
    let id = sourceId;
    const colon = sourceId.indexOf(":");
    if (colon > 0) {
      type = sourceId.slice(0, colon);
      id = sourceId.slice(colon + 1);
    }

    if (type === "rr") {
      const rest = id.split(":");
      const tenant = rrTenant(rest[0]);
      if (!tenant || !rest[1]) throw new Error("未找到播放地址");
      const detail = rrDetail(tenant, rest[1], sourceId);
      const ch = detail.chapters[ep - 1] || detail.chapters[0];
      if (!ch) throw new Error("未找到第 " + ep + " 集播放地址");
      const parts = String(ch.videoUrl).split(":");
      return rrPlayUrl(tenant, parts[2]);
    }

    if (type === "drama") {
      const data = getJson("/short-dramas/" + encodeURIComponent(id) + "?productId=1");
      const eps = (data && data.episodes) || [];
      let raw = "";
      for (let i = 0; i < eps.length; i++) {
        if (Number(eps[i].episodeNo) === ep) {
          raw = eps[i].videoUrl;
          break;
        }
      }
      if (!raw && eps[ep - 1]) raw = eps[ep - 1].videoUrl;
      if (!raw) throw new Error("未找到第 " + ep + " 集播放地址");
      return { url: toPlayUrl(raw), referer: PERMANENT_URL + "/", headers: { Referer: PERMANENT_URL + "/", "User-Agent": UA } };
    }

    const data = getJson("/videos/" + encodeURIComponent(id));
    if (!data || !data.videoUrl) throw new Error("未找到播放地址");
    return {
      url: toPlayUrl(data.videoUrl),
      referer: PERMANENT_URL + "/",
      
    };
  },
};
