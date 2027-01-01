load('config.js');
function execute(url) {
    let response = fetch(BASE_URL + '/');
    if (response.ok) {
        let doc = response.html();
        const data = [];
        const seen = {};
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
