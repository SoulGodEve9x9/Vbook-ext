load('config.js');
function execute(url) {
    let m = url.match(/(?:novel|read)\/(\d+)/);
    if (!m) return null;
    let id = m[1];
    const data = [];
    const seen = {};
    function collect(doc, selector) {
        doc.select(selector).forEach(function(e) {
            let href = e.attr('href');
            let cm = href.match(new RegExp('/novel/' + id + '/(\\d+)\\.html'));
            if (!cm || cm[1] === '0' || seen[cm[1]]) return;
            seen[cm[1]] = 1;
            data.push({
                name: e.text(),
                url: BASE_URL + '/novel/' + id + '/' + cm[1] + '.html',
                host: BASE_URL
            });
        });
    }
    let response = fetch(BASE_URL + '/novel/list/' + id + '/1.html');
    if (response.ok) collect(response.html(), 'ul li a');
    if (data.length === 0) {
        // list page is empty for some books; detail page links first/last chapters
        let detail = fetch(BASE_URL + '/novel/' + id + '.html');
        if (detail.ok) collect(detail.html(), '.chapterList a');
    }
    if (data.length) return Response.success(data);
    return null;
}
