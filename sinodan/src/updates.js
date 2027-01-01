load('config.js');
function execute(url) {
    let response = fetch(BASE_URL + '/');
    if (response.ok) {
        let doc = response.html();
        const data = [];
        const seen = {};
        doc.select('a').forEach(function(e) {
            let href = e.attr('href');
            let name = e.text();
            if (!href || !/^\/list\/\d+\.html$/.test(href) || !name || seen[href]) return;
            seen[href] = 1;
            data.push({
                name: name,
                link: BASE_URL + href,
                host: BASE_URL
            });
        });
        return Response.success(data);
    }
    return null;
}
