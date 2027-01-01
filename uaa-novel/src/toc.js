load('config.js');
function execute(url) {
    let id = novelIdOf(url);
    if (!id) return Response.error("Link truyện không hợp lệ");
    let res = apiGet("/novel/app/novel/catalog?id=" + id);
    if (!res || !res.json.model || !res.json.model.menus) return Response.error(LOGIN_ERROR);
    let chapters = [];
    // menus là các quyển (type=2), children là chương thật (type=1) của đúng
    // truyện này; truyện không chia quyển thì menus chứa thẳng chương.
    res.json.model.menus.forEach(function (menu) {
        if (!menu) return;
        if (menu.children && menu.children.length) {
            menu.children.forEach(function (ch) {
                if (!ch || !ch.id) return;
                let name = ch.title || ch.content || ("Chương " + (chapters.length + 1));
                if (menu.title) name = menu.title + " " + name;
                chapters.push({ name: name, url: BASE_URL + "/novel/chapter?id=" + ch.id });
            });
        } else if (String(menu.type) === "1" && menu.id) {
            chapters.push({
                name: menu.title || menu.content || ("Chương " + (chapters.length + 1)),
                url: BASE_URL + "/novel/chapter?id=" + menu.id
            });
        }
    });
    if (chapters.length === 0) return Response.error("Không lấy được mục lục UAA");
    return Response.success(chapters);
}
