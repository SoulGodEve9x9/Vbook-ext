load('config.js');

function fold(value) {
    var text = String(value || "");
    try { text = text.normalize("NFKC"); } catch (error) {}
    return text.toLowerCase();
}

function tokens(keyword) {
    var parts = fold(keyword).split(/\s+/), out = [];
    for (var i = 0; i < parts.length; i++) if (parts[i]) out.push(parts[i]);
    return out;
}

function score(entry, token) {
    var points = 0;
    if (entry.author === token) points += 8;
    else if (entry.author.indexOf(token) >= 0) points += 3;
    var exactTag = false, partialTag = false;
    for (var i = 0; i < entry.tags.length; i++) {
        var tag = fold(entry.tags[i]);
        if (tag === token) exactTag = true;
        else if (tag.indexOf(token) >= 0) partialTag = true;
    }
    if (exactTag) points += 6;
    else if (partialTag) points += 2;
    if (entry.title.indexOf(token) >= 0) points += 4;
    if (points === 0 && entry.description.indexOf(token) >= 0) points += 1;
    return points;
}

function execute(query, page) {
    if (clean(query).charAt(0) === "/") {
        try {
            var listing = fetchListing(clean(query), parseInt(page || "1", 10) || 1);
            return Response.success(listing.items, listing.next);
        } catch (error) {
            return Response.error("Lỗi 糖心Vlog: " + String(error));
        }
    }
    var words = tokens(clean(query));
    if (!words.length) return Response.success([], "");
    var pageNo = parseInt(page || "1", 10);
    if (!pageNo || pageNo < 1) pageNo = 1;
    try {
        var searchPage = getPage(BASE_URL + "/search/");
        var html = searchPage.text();
        var indexMatch = html.match(/data-index=["']([^"']+)["']/);
        var mediaMatch = html.match(/data-media-base=["']([^"']+)["']/);
        if (!indexMatch) return Response.error("Không tìm thấy chỉ mục tìm kiếm 糖心Vlog");
        var indexUrl = indexMatch[1];
        if (!/^https?:\/\//i.test(indexUrl)) indexUrl = BASE_URL + (indexUrl.charAt(0) === "/" ? "" : "/") + indexUrl;
        var mediaBase = mediaMatch && /^https?:\/\//i.test(mediaMatch[1]) ? mediaMatch[1].replace(/\/+$/, "") : MEDIA_FALLBACK;
        var indexResponse = fetch(indexUrl, {headers: pageHeaders(BASE_URL + "/search/"), timeout: 30000});
        if (!indexResponse.ok) return Response.error("Chỉ mục 糖心Vlog trả HTTP " + indexResponse.status);
        var rows = JSON.parse(indexResponse.text());
        if (!rows || !rows.length) return Response.error("Chỉ mục 糖心Vlog rỗng");
        var matches = [];
        for (var i = 0; i < rows.length; i++) {
            var row = rows[i];
            if (!row || row.length < 2 || typeof row[0] !== "string" || typeof row[1] !== "string") continue;
            var entry = {
                id: row[0].toLowerCase(),
                titleText: clean(row[1]),
                title: fold(row[1]),
                author: fold(row[2] || ""),
                tags: row[3] && row[3].length ? row[3] : [],
                duration: clean(row[4] || ""),
                description: fold(row[5] || "")
            };
            var total = 0, ok = true;
            for (var w = 0; w < words.length; w++) {
                var points = score(entry, words[w]);
                if (!points) { ok = false; break; }
                total += points;
            }
            if (ok) matches.push({entry: entry, score: total, order: i});
        }
        matches.sort(function (a, b) { return b.score - a.score || a.order - b.order; });
        var start = (pageNo - 1) * 20;
        var items = [];
        for (var n = start; n < matches.length && n < start + 20; n++) {
            var item = matches[n].entry;
            items.push({
                name: item.titleText,
                cover: mediaBase + "/" + item.id + "/cover.jpg",
                link: BASE_URL + "/v/" + item.id + "/",
                description: clean(rowAuthor(rows[matches[n].order]) + (item.duration ? " · " + item.duration : "")),
                tag: item.duration
            });
        }
        var next = start + 20 < matches.length ? String(pageNo + 1) : "";
        return Response.success(items, next);
    } catch (error) {
        return Response.error("Lỗi 糖心Vlog: " + String(error));
    }
}

function rowAuthor(row) {
    return typeof row[2] === "string" ? clean(row[2]) : "";
}
