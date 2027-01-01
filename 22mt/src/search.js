load('config.js');
function execute(key, page) {
    if (!page) page = 1;
    let response = fetch(BASE_URL + '/search.php?q=' + encodeURIComponent(key) + '&p=' + page);
    if (!response.ok) return Response.error('HTTP ' + response.status);
    let doc = response.html();
    let data = [];
    let seen = {};
    doc.select('dl').forEach(function (e) {
        let a = e.select('h3 a').first();
        let href = a.attr('href');
        if (!href || seen[href] || !/^\/[a-z0-9]+\/$/.test(href)) return;
        seen[href] = 1;
        data.push({
            name: a.text().replace(/^\[[^\]]+\]/, ''),
            link: absUrl(href),
            cover: absUrl(e.select('dt img').first().attr('src')),
            description: e.select('.book_other').first().text(),
            host: BASE_URL
        });
    });
    return Response.success(data);
}
