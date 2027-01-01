load('config.js');
function execute(url) {
    let pageUrl = normUrl(url);
    let parts = [];
    for (let p = 0; p < 10 && pageUrl; p++) {
        let response = fetch(pageUrl);
        if (!response.ok) break;
        let doc = response.html();
        doc.select('script').remove();
        let htm = doc.select('article').html();
        if (htm) parts.push(htm);
        let nextHref = doc.select('#next').attr('href');
        // Trang tiep cua cung chuong: /slug/123_2/
        if (nextHref && /_\d+\/$/.test(nextHref)) pageUrl = absUrl(nextHref);
        else pageUrl = '';
    }
    let htm = parts.join('<br>');
    htm = htm.replace(/第\(\d+\/\d+\)页/g, '');
    htm = htm.replace(/(<br>\s*){2,}/g, '<br>');
    htm = htm.replace(/&nbsp;/g, ' ');
    return Response.success(htm);
}
