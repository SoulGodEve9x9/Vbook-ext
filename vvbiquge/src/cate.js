load('config.js');
function execute(url, page) {
    if (!page) page = '1';
    let response = fetch(BASE_URL + url + page + '/');
    if (response.ok) {
        let doc = response.html();
        const data = [];
        const seen = {};
        doc.select('#newscontent li').forEach(function(e) {
            let a = e.select('.s2 a').first();
            let href = a.attr('href');
            if (!href || seen[href]) return;
            seen[href] = 1;
            data.push({
                name: a.text(),
                link: href.indexOf('http') === 0 ? href : BASE_URL + href,
                description: e.select('.s5').first().text(),
                host: BASE_URL
            });
        });
        let next = (parseInt(page) + 1).toString();
        return Response.success(data, next);
    }
    return null;
}
