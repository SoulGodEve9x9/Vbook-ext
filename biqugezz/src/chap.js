load('config.js');
function execute(url) {
    const doc = fetch(url).html('gbk');
    var contentEl = doc.select(".readcontent");
    contentEl.select(".readmiddle").remove();
    contentEl.select(".kongwen").remove();
    contentEl.select(".text-danger").remove();
    var content = contentEl.html();
    var nextPage = doc.select('a#linkNext').last();
    var guard = 0;
    while (nextPage && nextPage.text() === '下一页' && guard < 5) {
        guard++;
        var href = nextPage.attr('href');
        if (!href) break;
        var nextUrl = href.indexOf('http') === 0 ? href : BASE_URL + (href.charAt(0) === '/' ? href : '/' + href);
        const doc2 = fetch(nextUrl).html('gbk');
        var el2 = doc2.select(".readcontent");
        el2.select(".readmiddle").remove();
        el2.select(".kongwen").remove();
        el2.select(".text-danger").remove();
        content += el2.html();
        nextPage = doc2.select('a#linkNext').last();
    }
    content = content.replace(/<p><\/p>/g,'').replace(/&nbsp;/g,'');
    return Response.success(content);
}
