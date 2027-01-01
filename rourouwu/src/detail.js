load('config.js');
function execute(url) {
    let m = url.match(/(?:novel|read)\/(\d+)/);
    if (m) url = BASE_URL + '/novel/' + m[1] + '.html';
    let response = fetch(url);
    if (response.ok) {
        let doc = response.html();
        let detail = '';
        doc.select('.article_info_td > div').forEach(function(e) {
            detail += e.text() + '<br>';
        });
        return Response.success({
            name: doc.select('.h_nav_items').select('li').last().text(),
            cover: '', // site detail page only carries the site logo, no book cover
            author: doc.select('.article_info_td div').first().select('h2').text().trim(),
            description: doc.select('#novelMain').select('div').get(2).select('div').html(),
            detail: detail,
            host: BASE_URL
        });
    }
    return null;
}
