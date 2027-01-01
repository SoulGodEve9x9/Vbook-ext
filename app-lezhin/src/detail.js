load('config.js');
function execute(url) {
    let alias = aliasOf(url);
    let r = fetch(BASE + "/en/comic/" + alias, { headers: pageHeaders() });
    if (!r.ok) return Response.error("HTTP " + r.status);
    let text = unescapeRsc(r.text());
    let idm = text.match(/"content":\{"id":(\d+),"alias":"[^"]+"/);
    let titlem = text.match(/"display":\{"title":"([^"]+)","synopsis":"((?:[^"\\]|\\.)*)"/);
    let genrem = text.match(/"genres":\[([^\]]*)\]/);
    let genres = [];
    if (genrem) {
        let re = /"([^"]+)"/g, g;
        while ((g = re.exec(genrem[1])) !== null) genres.push({ title: g[1], input: g[1], script: "genre.js" });
    }
    let author = "";
    let am = text.match(/"artists":\[\{"id":"[^"]+","name":"([^"]+)"/);
    if (am) author = am[1];
    return Response.success({
        name: titlem ? titlem[1] : alias,
        cover: idm ? coverOf(idm[1]) : "",
        author: author,
        description: titlem ? titlem[2].replace(/\\"/g, '"') : "",
        detail: (genres.length ? ("Thể loại: " + genres.map(function (x) { return x.title; }).join(", ")) + "<br>" : "") + (hasAuth() ? "Đã gắn tài khoản Lezhin: mục lục hiện cả tập coin (tập chưa mua cần tự mua trên web/app, extension không tự trừ coin)." : "Guest: chỉ tập free/freed. Điền email/mật khẩu, Cookie hoặc accessToken trong cấu hình để đọc tập đã mua."),
        genres: genres,
        host: BASE
    });
}
