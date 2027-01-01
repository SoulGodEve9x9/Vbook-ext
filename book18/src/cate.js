load('config.js');
function execute(url,page) {
    if(!page) page = '1';
    url = url.replace(/^(?:https?:\/\/)?(?:[^@\n]+@)?(?:www\.)?([^:\/\n?]+)/img, BASE_URL);
    let response = fetch(BASE_URL + url + "?page=" + page + "&per-page=100");
    if (response.ok) {
        let doc = response.html();
        const data = [];
        doc.select(".col-md-6 ul li").forEach(function (e) {
          let a = e.select("a").first();
          if (!a || !a.attr("href")) return;
          data.push({ name: a.text(), link: BASE_URL + a.attr("href"), cover: BASE_URL + "/logo.png", description: a.text(), host: BASE_URL });
        });
        return Response.success(data, (parseInt(page) + 1).toString());
    }
    return null;
}
