load('config.js');

function execute(url) {
    url = url.replace(/^(?:https?:\/\/)?(?:[^@\n]+@)?(?:www\.)?([^:\/\n?]+)/img, BASE_URL);
    let response = fetch(BASE_URL + url);
    if (response.ok) {
        let doc = response.html('gbk');
        const data = [];


        let novels = doc.select("#gengxin ul li");

        novels.forEach(function (e) {

            let novelUrl = e.select(".s2 a").first().attr("href");

            data.push({
                    name: e.select(".s2 a").first().text(),
                    link: novelUrl,
                    description: e.select(".s4").first().text(),
                    cover: (function(u){let m=String(u).match(/\/(\d+)\/?$/); if(!m) return ""; let id=m[1]; return BASE_URL + "/files/article/image/" + Math.floor(parseInt(id)/1000) + "/" + id + "/" + id + "s.jpg";})(novelUrl),
                    host: BASE_URL
                });
        });

        return Response.success(data);
    }
    return null;
}