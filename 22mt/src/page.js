load('config.js');
function execute(url) {
    let first = normUrl(url);
    if (first.charAt(first.length - 1) !== '/') first = first + '/';
    let response = fetch(first);
    if (!response.ok) return Response.success([first]);
    let doc = response.html();
    let maxPage = 1;
    doc.select('a.page-link').forEach(function (e) {
        let m = e.attr('href').match(/index_(\d+)\.html$/);
        if (m) {
            let n = parseInt(m[1], 10);
            if (n > maxPage) maxPage = n;
        }
    });
    if (maxPage <= 1) return Response.success([first]);
    let pages = [];
    for (let i = 1; i <= maxPage; i++) pages.push(first + 'index_' + i + '.html');
    return Response.success(pages);
}
