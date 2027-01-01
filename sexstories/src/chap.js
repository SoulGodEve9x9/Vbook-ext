load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let fetchUrl = url;
    if (FILTER_UNDERAGE && fetchUrl.indexOf("view_adult") === -1) fetchUrl += (fetchUrl.indexOf("?") === -1 ? "?" : "&") + "view_adult=true";
    let response = fetch(fetchUrl);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    if (FILTER_UNDERAGE && /\/tags\/Underage/i.test(doc.html())) return Response.error("Filtered");
    doc.select("script, style, iframe, noscript, nav, header, footer, form, .comment_text, .comment_date, #bottom_panel, .rd-story-comments").forEach(function (el) { el.remove(); });
    let title = cleanText(doc.select("h1").first().text()) || cleanText(doc.title());
    let selectors = ["#story_center_panel", ".chapter-body", ".chapter-content", ".rd-story-prose", "#chapters .userstuff", ".userstuff", "article .entry-content", ".entry-content", "#story", ".story-content", "article", "main"];
    let best = ""; let bestLen = 0;
    for (let i = 0; i < selectors.length; i++) {
        let el = doc.select(selectors[i]).first();
        if (el.size() === 0) continue;
        let html = el.html() || "";
        let len = cleanText(el.text()).length;
        if (len > bestLen) { bestLen = len; best = html; }
        if (bestLen > 3000 && i < 6) break;
    }
    if (bestLen < 300) {
        let paras = [];
        doc.select("p").forEach(function (p) {
            let t = cleanText(p.text());
            if (t.length > 40) paras.push("<p>" + t + "</p>");
        });
        if (paras.join("").length > bestLen) best = paras.join("");
    }
    if (!best || cleanText(best.replace(/<[^>]+>/g, " ")).length < 200) return Response.error("Chapter content not found");
    return Response.success(best, title);
}
