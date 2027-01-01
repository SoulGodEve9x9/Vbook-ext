load('config.js');
function execute(key, page) {
    let response = fetch(BASE_URL + '/searchbf.html?searchkey=' + encodeURIComponent(key));
    if (response.ok) {
        let doc = response.html();
        const data = [];
        const seen = {};
        doc.select('#hotcontent .item').forEach(function(e) {
            let a = e.select('dl dt a').first();
            let href = a.attr('href');
            if (!href || seen[href]) return;
            seen[href] = 1;
            let cover = e.select('.image img').first().attr('data-original') || e.select('.image img').first().attr('src');
            data.push({
                name: a.text(),
                link: href.indexOf('http') === 0 ? href : BASE_URL + href,
                cover: cover,
                description: e.select('.btm a').first().text(),
                host: BASE_URL
            });
        });
        return Response.success(data);
    }
    return null;
}
