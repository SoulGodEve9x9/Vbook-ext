load('config.js');
function execute(url) {
    let response = fetch(BASE_URL + '/');
    if (response.ok) {
        let doc = response.html();
        const data = [];
        const seen = {};
        doc.select('a').forEach(function(a) {
            let img = a.select('img').first();
            let cover = img.attr('data-original') || '';
            let href = a.attr('href') || '';
            let name = a.attr('title') || img.attr('alt') || '';
            if (!cover || cover.indexOf('nocover') !== -1 || !/\/book\/\d+\//.test(href) || !name || seen[href]) return;
            seen[href] = 1;
            data.push({
                name: name,
                link: href.indexOf('http') === 0 ? href : BASE_URL + href,
                cover: cover,
                host: BASE_URL
            });
        });
        doc.select('#newscontent .l ul li').forEach(function(e) {
            let a = e.select('.s2 a').first();
            let href = a.attr('href');
            if (!href || seen[href]) return;
            seen[href] = 1;
            data.push({
                name: a.text(),
                link: href.indexOf('http') === 0 ? href : BASE_URL + href,
                description: (e.select('.s3 a').first().text() || e.select('.s5').first().text()),
                host: BASE_URL
            });
        });
        return Response.success(data);
    }
    return null;
}
