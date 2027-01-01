load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    if (SITE.mode === "wanwuu" || SITE.mode === "rysp") {
        if (SITE.mode === "rysp") {
            let r0 = fetchPage(url);
            if (r0.ok) {
                let eps = [];
                let re = /"chapter_id":\d+,"video_id":\d+,"title":"([^"]+)"/g;
                let text = r0.text();
                let m;
                while ((m = re.exec(text))) eps.push({ name: "Tập " + m[1], url: url + "#ep=" + m[1] });
                if (eps.length > 0) return Response.success(eps);
            }
        }
        return Response.success([{ name: "Xem video", url: url }]);
    }
    let fetchUrl = url;
    if (SITE.tocFromVideo) {
        let vid = url.match(/\/drama\/(\d+)/);
        if (vid) fetchUrl = BASE_URL + "/video/" + vid[1] + "/";
    }
    let response = fetchPage(fetchUrl);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    if (SITE.mode === "gp" || SITE.mode === "fetchplays") {
        let items = [];
        let seen = {};
        doc.select("[ep_slug]").forEach(function (el) {
            let slug = el.attr("ep_slug");
            if (!slug || seen[slug]) return;
            seen[slug] = true;
            let label = (el.text() || "").replace(/\s+/g, " ").trim() || slug;
            items.push({ name: label, url: url + "?ep_slug=" + slug });
        });
        if (items.length === 0) items.push({ name: "Xem video", url: url + "?ep_slug=hd" });
        return Response.success(items);
    }

    if (SITE.mode === "mxpro") {
        // Detail page embeds data-detail-play-catalog JSON: lines[] -> episodes[]
        // with line_id/url_id needed by the ticket+resolve stream API.
        let response2 = fetchPage(url);
        if (!response2.ok) return Response.error("HTTP " + response2.status);
        let m = response2.text().match(/data-detail-play-catalog>(\{.*?\})<\/script>/);
        if (m) {
            try {
                let cat = JSON.parse(m[1]);
                let seen = {};
                let eps = [];
                (cat.lines || []).forEach(function (line) {
                    (line.episodes || []).forEach(function (ep) {
                        let no = ep.episode_no;
                        if (seen[no]) return;
                        seen[no] = true;
                        eps.push({ name: ep.episode_name || ("Tập " + no), no: no,
                            url: BASE_URL + "/p/" + cat.vod_id + "-1-" + no + ".html?line_id=" + line.line_id +
                                 "&url_id=" + ep.url_id + "&source_vod_id=" + (line.source_vod_id || cat.vod_id) });
                    });
                });
                eps.sort(function (a, b) { return a.no - b.no; });
                eps.forEach(function (e) { delete e.no; });
                if (eps.length > 0) return Response.success(eps);
            } catch (error) {}
        }
        return Response.success([{ name: "Tập 1", url: url }]);
    }
    if (SITE.mode === "ppnix") {
        // Detail page embeds m3u8=[...] episode params; stream is /info/m3u8/{id}/{param}.m3u8
        let response3 = fetchPage(url);
        if (!response3.ok) return Response.error("HTTP " + response3.status);
        let m3 = response3.text().match(/m3u8=\[([^\]]*)\]/);
        let eps3 = [];
        if (m3) {
            let re3 = /'([^']+)'|"([^"]+)"/g;
            let mm;
            while ((mm = re3.exec(m3[1]))) {
                let p = mm[1] || mm[2];
                let label = p === "1080P" ? "Xem phim" : (/^\d+$/.test(p) ? "Tập " + p : p);
                eps3.push({ name: label, url: url + "?ep=" + encodeURIComponent(p) });
            }
        }
        if (eps3.length === 0) eps3.push({ name: "Xem phim", url: url + "?ep=1080P" });
        return Response.success(eps3);
    }
    let epRe = new RegExp(SITE.epRe);
    let byUrl = {};
    let list = [];
    doc.select("a[href]").forEach(function (el) {
        let href = el.attr("href") || "";
        let link = absUrl(href);
        let path = link.replace(/^https?:\/\/[^\/]+/i, "");
        if (!epRe.test(path)) return;
        let label = (el.text() || "").replace(/\s+/g, " ").trim();
        if (byUrl[link]) {
            let prev = byUrl[link];
            if (/第\s*\d+\s*集/.test(label) && !/第\s*\d+\s*集/.test(prev.name)) prev.name = label;
            return;
        }
        let item = { name: label, url: link };
        byUrl[link] = item;
        list.push(item);
    });
    // Detail pages often link related items with the same ep URL shape:
    // keep only episodes carrying this item's own numeric id when some do.
    // If none carry it (ep id differs from detail id), keep the full list.
    let detailId = null;
    let idMatch = url.match(/(?:series_id|video_id)=(\d+)/) || url.match(/GV(\d+)/i) || url.match(/\/id\/(\d+)/) || url.replace(/^https?:\/\/[^\/]+/i, "").match(/(?:^|[^0-9])(\d+)(?:[^0-9]|$)/);
    if (idMatch) detailId = idMatch[1];
    if (detailId && list.length > 1) {
        let ownRe = new RegExp("(^|[^0-9])" + detailId + "([^0-9]|$)");
        let own = list.filter(function (item) { return ownRe.test(item.url.replace(/^https?:\/\/[^\/]+/i, "")); });
        if (own.length > 0 && own.length < list.length) list = own;
    }
    // Multi-line sites repeat each episode per source line: keep first per episode number.
    if (SITE.dedupeEp) {
        function epNum(item) {
            let m = item.name.match(/第\s*0*(\d+)\s*集/) || item.name.trim().match(/^0*(\d+)$/);
            return m ? m[1] : null;
        }
        let hasEpNum = list.some(function (item) { return epNum(item) !== null; });
        if (hasEpNum) {
            let seenNum = {};
            list = list.filter(function (item) {
                let n = epNum(item);
                if (n === null || seenNum[n]) return false;
                seenNum[n] = true;
                return true;
            });
        } else if (SITE.movieSingle && list.length > 1) {
            // Movie detail lists many source lines for one film: keep first line only.
            list = list.slice(0, 1);
        } else {
            let byNum = {};
            let deduped = [];
            list.forEach(function (item) {
                let m = item.url.match(/-(\d+)(?:\.html|\/)?(?:\?.*)?$/) || item.name.match(/(\d+)\s*$/);
                let key = m ? m[1] : item.url;
                if (!byNum[key]) { byNum[key] = true; deduped.push(item); }
            });
            list = deduped;
        }
    }
    list.forEach(function (item, i) {
        if (!item.name || item.name.length > 30) item.name = "Tập " + (i + 1);
    });
    if (list.length === 0) list.push({ name: "Tập 1", url: url });
    return Response.success(list);
}
