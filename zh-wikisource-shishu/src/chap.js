load('config.js');
function execute(url) {
    let title = titleOf(url);
    let sec = "";
    let m = (url || "").match(/[?#]sec[=-](\d+)/);
    if (m) sec = m[1];
    let params = { action: "parse", format: "json", page: title, prop: "text", redirects: "1", disableeditsection: "1" };
    if (sec) params.section = sec;
    let data = api(params);
    if (!data || !data.parse || !data.parse.text) return Response.error("Không lấy được nội dung");
    let html = data.parse.text["*"] || "";
    let doc = Html.parse(html);
    doc.select("table, .navbox, .reflist, .references, .mw-editsection, script, style, .hatnote, .ambox, .metadata, sup.reference, #toc, .toc, .mw-references-wrap, .printfooter, .catlinks").forEach(function (el) { el.remove(); });
    let content = doc.select("body").html() || html;
    let cutHeads = ["注釋", "注释", "參考文獻", "参考文献", "外部連結", "外部链接", "參見", "参见"];
    for (let i = 0; i < cutHeads.length; i++) {
        let idx = content.indexOf(">" + cutHeads[i] + "<");
        if (idx > 800) {
            let hStart = content.lastIndexOf("<h2", idx);
            content = content.substring(0, hStart > 800 ? hStart : idx);
        }
    }
    if (content.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").length < 50) {
        return Response.error("Nội dung quá ngắn");
    }
    return Response.success(content, data.parse.title || title);
}
