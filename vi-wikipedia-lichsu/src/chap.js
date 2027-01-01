load('config.js');
function execute(url) {
    let title = titleOf(url);
    let sec = "";
    let m = (url || "").match(/#sec-(\d+)/);
    if (m) sec = m[1];
    let params = { action: "parse", format: "json", page: title, prop: "text", redirects: "1", disableeditsection: "1" };
    if (sec) params.section = sec;
    let data = api(params);
    if (!data || !data.parse || !data.parse.text) return Response.error("Không lấy được nội dung");
    let html = data.parse.text["*"] || "";
    let doc = Html.parse(html);
    doc.select("table, .navbox, .reflist, .references, .mw-editsection, script, style, .hatnote, .ambox, .metadata, sup.reference").forEach(function (el) { el.remove(); });
    let content = doc.select("body").html() || html;
    if (content.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").length < 50) {
        return Response.error("Nội dung quá ngắn");
    }
    return Response.success(content, data.parse.title || title);
}
