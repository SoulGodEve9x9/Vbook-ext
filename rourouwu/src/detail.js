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
            cover: doc.select('img').attr('src'),
            author: doc.select('div').get(0).text().replace('作者：', ''),
            description: doc.select('#novelMain').select('div').get(2).select('div').html(),
            detail: detail,
            host: BASE_URL
        });
    }
    return null;
}
