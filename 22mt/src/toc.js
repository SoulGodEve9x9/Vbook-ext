load('config.js');
function execute(url) {
    let response = fetch(normUrl(url));
    if (!response.ok) return Response.error('HTTP ' + response.status);
    let doc = response.html();
    let data = [];
    let seen = {};
    doc.select('.book_list2 li a').forEach(function (e) {
        let href = e.attr('href');
        if (!href || seen[href]) return;
        seen[href] = 1;
        data.push({name: e.text(), url: absUrl(href), host: BASE_URL});
    });
    return Response.success(data);
}
