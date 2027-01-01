load('config.js');
function execute(key, page) {
    page = page || 1;
    let searchHeaders = { "User-Agent": UserAgent.chrome(), "Referer": BASE + "/en/webtoon/search_v2", "X-Requested-With": "XMLHttpRequest" };
    if (hasAuth()) {
        let c = authCookie(false);
        if (c && c !== "JAR") searchHeaders["Cookie"] = c;
    }
    let r = fetch(BASE + "/webtoon/get_search_data_v2?keyword=" + encodeURIComponent(key || "") + "&page=" + page,
        { headers: searchHeaders });
    if (!r.ok) return Response.error("HTTP " + r.status);
    let j = r.json();
    let hits = [];
    try { hits = j.searchResult.hits.hits || []; } catch (error) {}
    let items = [];
    hits.forEach(function (h) {
        let s = h._source || {};
        if (!s.toon_idx) return;
        let cover = "";
        if (s.image) cover = s.image.general_thumbnail || s.image.adult_thumbnail || "";
        items.push({ name: s.title || ("Toon " + s.toon_idx), link: BASE + "/en/webtoon/episode/toon/" + s.toon_idx, cover: cover, description: "", host: BASE });
    });
    return Response.success(items, items.length >= 10 ? page + 1 : null);
}
