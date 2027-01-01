load('config.js');
// Detail page carries: 共83集 · 2026/12/31 上线, heat, score, likes, favourites,
// rank badge, genre chips, 演员 list and 简介 synopsis. Surface all of it.
let GENRE_SLUGS = { "爱情": "romance", "年代": "period", "逆袭": "comeback", "传奇": "legend",
    "成长": "growth", "家庭": "family", "家族": "clan", "萌宝": "cute-kids", "悬疑": "suspense",
    "惊悚": "thriller", "恐怖": "horror", "志怪": "supernatural", "古装": "costume", "玄幻": "fantasy",
    "奇幻": "wonder", "奇幻脑洞": "magic-fantasy", "都市": "urban", "青春": "youth", "喜剧": "comedy",
    "科幻": "sci-fi", "灾难": "disaster", "战争": "war", "综艺": "variety", "剧情": "drama",
    "动作": "action", "冒险": "adventure" };
function execute(url) {
    url = normalizeUrl(url);
    let response = fetchPage(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let name = doc.select("h1").text().trim();
    let ogTitle = doc.select("meta[property=og:title]").first();
    if (!name && ogTitle) name = (ogTitle.attr("content") || "").split(/[-_|]/)[0].trim();
    if (!name) name = doc.select("title").text().split(/[-_|]/)[0].trim();
    let cover = "";
    let ogImage = doc.select("meta[property=og:image]").first();
    if (ogImage) cover = absUrl(ogImage.attr("content"));
    if (!cover || /expose\.|default/i.test(cover)) {
        let cards = parseCards(doc);
        for (let i = 0; i < cards.length; i++) {
            if (cards[i].link === url && cards[i].cover) { cover = cards[i].cover.replace(/#script=cover\.js$/, ""); break; }
        }
    }
    let bodyText = (doc.select("body").text() || "").replace(/\s+/g, " ");
    let description = "";
    doc.select("p").forEach(function (n) {
        let txt = (n.text() || "").replace(/\s+/g, " ").trim();
        if (!description && txt.indexOf("简介：") === 0) description = txt.substring(3).trim();
    });
    if (!description) {
        let ogDesc = doc.select("meta[property=og:description]").first();
        if (ogDesc) description = (ogDesc.attr("content") || "").trim();
    }
    let actors = [];
    doc.select("a[href]").forEach(function (a) {
        let href = a.attr("href") || "";
        let label = (a.text() || "").trim();
        if (href.indexOf("/character/") === 0 && label && actors.indexOf(label) < 0) actors.push(label);
    });
    let typePath = /漫剧热播榜/.test(bodyText) ? "/category/comic-drama"
        : /AI剧热播榜/.test(bodyText) ? "/category/ai-drama" : "/category/real-drama";
    // keywords meta: <name>,红果短剧,短剧漫剧大全,高清免费观看,<genres...>,<actors...>
    let genreNames = [];
    let kw = doc.select("meta[name=keywords]").first();
    if (kw) {
        (kw.attr("content") || "").split(/[,，]/).forEach(function (word) {
            word = word.trim();
            if (word && word !== name && word !== "红果短剧" && word.indexOf("大全") < 0 &&
                word.indexOf("免费观看") < 0 && actors.indexOf(word) < 0 && genreNames.length < 6)
                genreNames.push(word);
        });
    }
    let genres = genreNames.map(function (g) {
        let input = GENRE_SLUGS[g] ? typePath + "/" + GENRE_SLUGS[g] + "?page={page}" : typePath + "?page={page}";
        return { title: g, input: input, script: "search.js" };
    });
    let parts = [];
    let m;
    if ((m = bodyText.match(/共\s*(\d+)\s*集/))) parts.push(m[1] + " tập");
    if ((m = bodyText.match(/(\d{4}\/\d{2}\/\d{2})\s*上线/))) parts.push("Lên sóng " + m[1]);
    if ((m = bodyText.match(/(\d+\.\d+)分/))) parts.push("★" + m[1]);
    if ((m = bodyText.match(/([\d.]+万热度)/))) parts.push(m[1]);
    if ((m = bodyText.match(/([\d.]+万)\s*次点赞/))) parts.push(m[1] + " lượt thích");
    if ((m = bodyText.match(/([\d.]+万)\s*收藏/))) parts.push(m[1] + "收藏");
    if ((m = bodyText.match(/((?:真人剧|漫剧|AI剧)热播榜\s*No\.\d+)/))) parts.push(m[1]);
    if (genreNames.length) parts.push(genreNames.join(" / "));
    if (actors.length) parts.push("Diễn viên: " + actors.join(", "));
    let ongoing = /连载|更新至|更新中/.test(bodyText) && bodyText.indexOf("已完结") < 0;
    return Response.success({
        name: name,
        author: actors.length ? actors.slice(0, 4).join(" / ") : SITE.name,
        cover: withCover(upscaleCover(cover)),
        description: description,
        detail: parts.join(" · "),
        url: url,
        type: "video",
        format: SITE.format,
        ongoing: ongoing,
        genres: genres,
        suggests: [{ title: "Bảng xếp hạng đang hot", input: "/rank/hot-drama?page={page}", script: "search.js" }]
    });
}
