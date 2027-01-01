load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let slug = pathOf(url).replace(/\/+$/, "").split("/").pop();
    if (TOC_MODE === "self") {
        return Response.success([{ name: "Đọc truyện", url: url, description: "", lock: false, pay: false }]);
    }
    if (TOC_MODE === "api_chapters") {
        let items = [];
        let seenChap = {};
        for (let page = 1; page <= 10; page++) {
            let response = fetch(BASE_URL + "/api/manga/" + slug + "/chapters?page=" + page, { headers: { "Referer": url } });
            if (!response.ok) break;
            let data = response.json();
            let chs = (data && data.data && data.data.chapters) || [];
            let added = 0;
            for (let i = 0; i < chs.length; i++) {
                let u = BASE_URL + "/manga/" + slug + "/" + chs[i].chapter_slug;
                if (seenChap[u]) continue;
                seenChap[u] = true; added++;
                items.push({ name: chs[i].chapter_name || chs[i].chapter_slug, url: u, description: "", lock: false, pay: false });
            }
            if (chs.length < 50 || added === 0) break;
        }
        if (items.length > 0) return Response.success(sortToc(items));
    }
    if (TOC_MODE === "zet_api") {
        let items = [];
        let prefix = BASE_URL.indexOf("zettruyen") !== -1 ? "/truyen-tranh/" + slug + "/chuong-" : "/manga/" + slug + "/chapter-";
        for (let page = 1; page <= 20; page++) {
            let response = fetch(BASE_URL + "/api/comics/" + slug + "/chapters?per_page=100&page=" + page, { headers: { "Referer": url } });
            if (!response.ok) break;
            let data = response.json();
            let chs = (data && data.data && data.data.chapters) || [];
            for (let i = 0; i < chs.length; i++) {
                items.push({ name: chs[i].chapter_name || ("Chapter " + chs[i].chapter_num), url: BASE_URL + prefix + chs[i].chapter_num, description: "", lock: false, pay: false });
            }
            if (chs.length < 100) break;
        }
        if (items.length > 0) return Response.success(sortToc(items));
    }
    if (TOC_MODE === "tapas_api") {
        let response = fetch(url);
        if (!response.ok) return Response.error("HTTP " + response.status);
        let html = response.text();
        let sidMatch = url.match(/\/series\/(\d+)/) || html.match(/data-series-id="(\d+)"/);
        if (!sidMatch) return Response.error("series id not found");
        let sid = sidMatch[1];
        let seen = {};
        let ids = [];
        for (let page = 1; page <= 20; page++) {
            let r = fetch(BASE_URL + "/series/" + sid + "/episodes?page=" + page, { headers: { "Referer": url } });
            if (!r.ok) break;
            let data = r.json();
            let body = (data && data.data && data.data.body) || "";
            let found = body.match(/data-permalink="\/episode\/(\d+)"/g) || [];
            for (let i = 0; i < found.length; i++) {
                let id = found[i].match(/(\d+)/)[1];
                if (!seen[id]) { seen[id] = true; ids.push(id); }
            }
            let hasNext = data && data.data && data.data.pagination && data.data.pagination.has_next;
            if (!hasNext) break;
        }
        ids.reverse();
        let items = [];
        for (let i = 0; i < ids.length; i++) {
            items.push({ name: "Episode " + (i + 1), url: BASE_URL + "/episode/" + ids[i], description: "", lock: false, pay: false });
        }
        return Response.success(items);
    }
    if (TOC_MODE === "api_manga_chapters") {
        let r = fetch(BASE_URL + "/api/manga/" + slug + "/chapters", { headers: { "Referer": url } });
        if (r.ok) {
            let data = r.json();
            let items = [];
            let seenNum = {};
            function walk(o) {
                if (!o || typeof o !== "object") return;
                if (o.length !== undefined && typeof o !== "string") { for (let i = 0; i < o.length; i++) walk(o[i]); return; }
                let num = o.chapter_number || o.chapter_num || o.number || o.chapter;
                if (num !== undefined && num !== null && !seenNum[String(num)]) {
                    seenNum[String(num)] = true;
                    items.push({ name: "Chapter " + num, url: BASE_URL + "/manga/" + slug + "/chapter-" + num, description: "", lock: false, pay: false });
                }
                for (let k in o) walk(o[k]);
            }
            walk(data);
            if (items.length > 0) return Response.success(sortToc(items));
        }
    }
    if (TOC_MODE === "giga") {
        let r = fetch(url);
        if (!r.ok) return Response.error("HTTP " + r.status);
        let html = r.text();
        let sid = html.match(/\/rss\/series\/(\d+)/) || html.match(/data-giga_series="(\d+)"/);
        if (sid) {
            let rr = fetch(BASE_URL + "/rss/series/" + sid[1], { headers: { "Referer": url } });
            if (rr.ok) {
                let xml = rr.text();
                let items = [];
                let seenEp = {};
                let parts = xml.split("<item>");
                for (let i = 1; i < parts.length; i++) {
                    let tm = parts[i].match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/);
                    let lm = parts[i].match(/<link>([^<]+)<\/link>/);
                    if (!lm || seenEp[lm[1]]) continue;
                    seenEp[lm[1]] = true;
                    items.push({ name: tm ? cleanText(tm[1]) : lm[1], url: lm[1], description: "", lock: false, pay: false });
                }
                if (items.length > 0) { items.reverse(); return Response.success(items); }
            }
        }
        return Response.success([{ name: "Đọc truyện", url: url, description: "", lock: false, pay: false }]);
    }
    if (TOC_MODE === "madara_ajax") {
        let r = fetch(url.replace(/\/+$/, "") + "/ajax/chapters/", { method: "POST", headers: { "Referer": url, "X-Requested-With": "XMLHttpRequest" }, body: {} });
        if (r.ok) {
            let items = parseToc(r.html(), url);
            if (items.length > 0) return Response.success(items);
        }
    }
    if (BASE_URL.indexOf("webtoons.com") !== -1) {
        let all = [];
        let seenEp = {};
        for (let page = 1; page <= 30; page++) {
            let sep = url.indexOf("?") === -1 ? "?" : "&";
            let r = fetch(url + sep + "page=" + page);
            if (!r.ok) break;
            let eps = parseToc(r.html(), url);
            let added = 0;
            for (let i = 0; i < eps.length; i++) {
                if (seenEp[eps[i].url]) continue;
                seenEp[eps[i].url] = true; added++; all.push(eps[i]);
            }
            if (added === 0) break;
        }
        if (all.length > 0) return Response.success(sortToc(all));
    }
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    return Response.success(parseToc(response.html(), url));
}
