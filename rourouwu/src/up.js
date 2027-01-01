load('config.js');
function execute(url, page) {
    // Genre sort pages on www carry real covers; home is a text list.
    // www /read/<id>/ ids work on mm as /novel/<id>.html.
    if (url && url.indexOf('/sort') === 0) {
        let n = parseInt(page) || 1;
        let sortUrl = WWW_URL + url.replace(/\/\d+\/$/, '/' + n + '/');
        let r = fetch(sortUrl);
        if (!r.ok) return Response.error('HTTP ' + r.status);
        let doc = r.html('gbk');
        const data = [];
        const seen = {};
        doc.select('#alistbox .pic a').forEach(function(e) {
            let href = e.attr('href') || '';
            let m = href.match(/\/read\/(\d+)\//);
            if (!m || seen[m[1]]) return;
            let img = e.select('img').first();
            let name = img.attr('alt') || e.attr('title') || '';
            name = name.replace(/最新章节列表$/, '');
            if (!name) return;
            seen[m[1]] = 1;
            data.push({
                name: name,
                link: BASE_URL + '/novel/' + m[1] + '.html',
                cover: img.attr('src') || '',
                host: BASE_URL
            });
        });
        if (!data.length) return Response.error('No items');
        return Response.success(data, String(n + 1));
    }
    let response = fetch(WWW_URL + '/');
    if (response.ok) {
        let doc = response.html('gbk');
        const data = [];
        const seen = {};
        doc.select('.titletop ul li a').forEach(function(e) {
            let href = e.attr('href');
            let m = href.match(/\/read\/(\d+)\//);
            if (!m || seen[m[1]]) return;
            seen[m[1]] = 1;
            data.push({
                name: e.text(),
                link: BASE_URL + '/novel/' + m[1] + '.html',
                host: BASE_URL
            });
        });
        return Response.success(data);
    }
    return null;
}
