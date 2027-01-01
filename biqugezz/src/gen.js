load('config.js');

function execute(url,page) {
    if(!page) page = '1';
    url = url.replace(/^(?:https?:\/\/)?(?:[^@\n]+@)?(?:www\.)?([^:\/\n?]+)/img, BASE_URL);
    url = url.replace(".html", "");
    let response = fetch(BASE_URL + url + "-" + page + ".html");
    if (response.ok) {
        let doc = response.html('gbk');
        const data = [];


        let novels = doc.select("#fengtui .bookbox");

        novels.forEach(function (e) {

            let novelUrl = e.select("h4 a").first().attr("href");

            data.push({
                    name: e.select("h4 a").first().text(),
                    link: novelUrl,
                    description: e.select(".author").first().text(),
                    cover: (function(u){let m=String(u).match(/\/(\d+)\/?$/); if(!m) return ""; let id=m[1]; return BASE_URL + "/files/article/image/" + Math.floor(parseInt(id)/1000) + "/" + id + "/" + id + "s.jpg";})(novelUrl),
                    host: BASE_URL
                });
        });
        let next = (parseInt(page) + 1).toString();
        return Response.success(data, next);
    }
    return null;
}