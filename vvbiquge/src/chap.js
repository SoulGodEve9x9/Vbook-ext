load('config.js');
function execute(url) {
    if (url.indexOf('http') !== 0) url = BASE_URL + (url.charAt(0) === '/' ? url : '/' + url);
    url = url.replace(/^(?:https?:\/\/)?(?:[^@\n]+@)?(?:www\.)?([^:\/\n?]+)/img, BASE_URL);
    let response = fetch(url);
    if (response.ok) {
        let doc = response.html();
        doc.select('script').remove();
        let content = doc.select('#content').html();
        if (!content) content = doc.select('#booktxt').html();
        return Response.success(content);
    }
    return null;
}
