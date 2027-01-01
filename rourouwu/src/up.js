load('config.js');
function execute(url) {
    // wap/mm home listing ids have no chapters; www home /read/<id>/ ids work on mm as /novel/<id>.html
    let response = fetch(WWW_URL + '/');
    if (response.ok) {
        let doc = response.html();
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
