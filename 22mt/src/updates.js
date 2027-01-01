load('config.js');
function execute(url, page) {
    if (!page) page = 1;
    let target = url || '/';
    if (page > 1) {
        let m = target.match(/^\/list\/(\d+)\.html$/);
        if (m) target = '/list/' + m[1] + '/' + page + '.html';
        else if (target.charAt(target.length - 1) === '/') target = target + page + '.html';
    }
    let data = [];
    let seen = {};
    parseListing(fetch(normUrl(target)), data, seen);
    // Nhieu slug chua dau cau fullwidth bi site tra 404 nen da loc bo;
    // neu con it item thi gop them trang 2.
    if (page === 1 && data.length < 10 && target.charAt(target.length - 1) === '/') {
        parseListing(fetch(normUrl(target + '2.html')), data, seen);
    }
    return Response.success(data);
}

function parseListing(response, data, seen) {
    if (!response || !response.ok) return;
    let doc = response.html();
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
    if (data.length === 0) {
        doc.select('.tab-content').forEach(function (e) {
            let a = e.select('.bookname a').first();
            let href = a.attr('href');
            if (!href || seen[href] || !/^\/[a-z0-9]+\/$/.test(href)) return;
            seen[href] = 1;
            data.push({
                name: a.text(),
                link: absUrl(href),
                description: e.select('.chap a').first().text(),
                host: BASE_URL
            });
        });
    }
}
