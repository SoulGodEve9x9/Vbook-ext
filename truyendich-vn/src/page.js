load('config.js');
function execute(url) {
    url = normalizeUrl(url).split("#")[0];
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let maxPage = 1;
    doc.select("a[href]").forEach(function (a) {
        let href = a.attr("href");
        let m = null;
        if (TOC_MODE === "page_trang") m = href.match(/trang-(\d+)/);
        else if (TOC_MODE === "page_query") m = href.match(/[?&]page=(\d+)/);
        else if (TOC_MODE === "page_num") m = href.match(/\/(\d+)\/?(?:#|$)/);
        if (m && parseInt(m[1]) > maxPage && parseInt(m[1]) < 5000) maxPage = parseInt(m[1]);
    });
    let pages = [];
    let base = url.replace(/\/trang-\d+\/?$/, "/").replace(/[?&]page=\d+/, "").replace(/\/\d+\/?$/, "/");
    for (let i = 1; i <= maxPage; i++) {
        if (TOC_MODE === "page_trang") pages.push(base.replace(/\/+$/, "") + "/trang-" + i + "/");
        else if (TOC_MODE === "page_query") pages.push(base + (base.indexOf("?") === -1 ? "?" : "&") + "page=" + i);
        else if (TOC_MODE === "page_num") pages.push(base.replace(/\/+$/, "") + "/" + i + "/");
    }
    if (TOC_MODE === "page_trang") pages.reverse();
    return Response.success(pages.length > 0 ? pages : [url]);
}
