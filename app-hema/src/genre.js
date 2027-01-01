load('config.js');
// Dual purpose: no input = genre list (typeThreeList from home payload);
// numeric input = paged browse listing for that genre id (home tabs, detail
// genre chips and explore chips all call it this way).
function execute(input, page) {
    if (!input) {
        let r = fetch(BASE + "/", { headers: headers() });
        let pp = r.ok ? nextData(r.text()) : null;
        let genres = [];
        let seen = {};
        ((pp && pp.typeThreeList) || []).forEach(function (g) {
            let id = (g.typeThreeIds && g.typeThreeIds[0]) || "";
            if (!g.name || !id || seen[id]) return;
            seen[id] = 1;
            genres.push({ title: g.name, input: String(id), script: "genre.js" });
        });
        if (!genres.length) {
            genres = [{ title: "都市", input: "1129", script: "genre.js" },
                      { title: "漫剧", input: "1115", script: "genre.js" },
                      { title: "情感流", input: "1294", script: "genre.js" },
                      { title: "家庭", input: "714", script: "genre.js" }];
        }
        return Response.success(genres);
    }
    page = parseInt(page, 10) || 1;
    let typeId = String(input);
    let r = fetch(BASE + "/browse/" + typeId + "/" + page, { headers: headers() });
    if (!r.ok) return Response.error("HTTP " + r.status);
    let pp = nextData(r.text());
    if (!pp || !pp.bookList) return Response.error("Không tải được danh sách Hà Mã");
    let items = mapBooks(pp.bookList);
    return Response.success(items, page < (pp.pages || 1) ? page + 1 : null);
}
