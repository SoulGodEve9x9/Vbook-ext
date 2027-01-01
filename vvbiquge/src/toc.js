load('config.js');
function execute(url) {
    let m = url.match(/\/book\/(\d+)\//);
    if (!m) return null;
    let id = m[1];
    const data = [];
    const seen = {};
    function collect(doc) {
        doc.select('#list a').forEach(function(e) {
            let href = e.attr('href');
            if (!href || !/\/book\/\d+\/\d+\.html/.test(href) || seen[href]) return;
            seen[href] = 1;
            data.push({
                name: e.text(),
                url: href.indexOf('http') === 0 ? href : BASE_URL + href,
                host: BASE_URL
            });
        });
    }
    let first = fetch(BASE_URL + '/indexlist/' + id + '/');
    if (!first.ok) return null;
    let doc = first.html();
    collect(doc);
    let pages = [];
    doc.select('#indexselect option').forEach(function(e) {
        let v = e.attr('value');
        if (v && v !== '/indexlist/' + id + '/') pages.push(v);
    });
    // 50 chapters/page; cap to avoid excessive requests on very long books
    if (pages.length > 24) pages = pages.slice(0, 24);
    for (let i = 0; i < pages.length; i++) {
        let r = fetch(BASE_URL + pages[i]);
        if (r.ok) collect(r.html());
    }
    return Response.success(data);
}
