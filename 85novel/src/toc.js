load('config.js');
// Chapter list is loaded by the site via POST ?_xsrf=<token> {action:"auth"}
// (returns total chapter count) then {action:"chapters", slice:[from,to]}.
// Token is embedded in the detail page x-data="Login(0,'<token>',...)".
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let html = response.text();
    // API POST needs the session cookie set by this GET (403 without it);
    // vBook jar may carry it, but pass it explicitly when readable.
    let cookie = "";
    try {
        let sc = "";
        if (response.header) sc = response.header("set-cookie") || "";
        else if (response.headers && response.headers.getSetCookie) sc = response.headers.getSetCookie().join(", ");
        else if (response.headers && response.headers.get) sc = response.headers.get("set-cookie") || "";
        let parts = String(sc).match(/[^,;\s]+=[^;,]*/g) || [];
        let keep = [];
        for (let i = 0; i < parts.length; i++) {
            let kv = parts[i].trim();
            if (/^(path|expires|max-age|domain|samesite|secure|httponly)=/i.test(kv)) continue;
            if (kv.indexOf("=") > 0) keep.push(kv);
        }
        cookie = keep.join("; ");
    } catch (e) {}
    let tm = html.match(/Login\(\d+,\s*'([^']+)'/);
    let chapters = [];
    if (tm) {
        let api = url + "?_xsrf=" + encodeURIComponent(tm[1]);
        let headers = { "Content-Type": "application/json", "Referer": url, "X-Requested-With": "XMLHttpRequest" };
        if (cookie) headers["Cookie"] = cookie;
        let total = 0;
        let authRes = fetch(api, { method: "POST", headers: headers, body: JSON.stringify({ action: "auth" }) });
        if (authRes.ok) {
            try {
                let auth = authRes.json();
                if (auth && auth.result) total = parseInt(auth.result.chapters) || 0;
            } catch (e) {}
        }
        let step = 100;
        for (let from = 1; from <= Math.max(total, 1); from += step) {
            let to = Math.min(from + step - 1, Math.max(total, step));
            let data = null;
            let chapRes = fetch(api, { method: "POST", headers: headers, body: JSON.stringify({ action: "chapters", slice: [from, to] }) });
            if (chapRes.ok) { try { data = chapRes.json(); } catch (e) {} }
            {
                let list = data && data.result && data.result.chapters;
                if (!list || !list.length) break;
                for (let i = 0; i < list.length; i++) {
                    let cu = list[i].ChapterUrl || "";
                    if (cu.indexOf("http") !== 0 && cu.charAt(0) !== "/") cu = "/book/" + cu;
                    chapters.push({ name: list[i].ChapterName || ("Chapter " + (chapters.length + 1)), url: absUrl(cu), description: "", lock: false, pay: false });
                }
                if (list.length < step) break;
            }
            if (!total) break;
        }
    }
    if (chapters.length) return Response.success(chapters);
    // Fallback: static chapter links on the detail page (relative to /book/)
    let doc = Html.parse(html);
    let seen = {};
    doc.select("a[href]").forEach(function (a) {
        let href = a.attr("href") || "";
        let m = href.match(/^(\d+)\/(\d+)\.html$/);
        if (!m) return;
        let full = BASE_URL + "/book/" + href;
        if (seen[full]) return; seen[full] = true;
        chapters.push({ name: cleanText(a.text()) || full, url: full, description: "", lock: false, pay: false });
    });
    chapters.reverse();
    return Response.success(chapters);
}
