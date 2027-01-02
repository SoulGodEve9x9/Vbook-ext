load('config.js');

function execute(url) {
    try {
        var body = getPage(url).select(".post-body").first();
        if (!body) return Response.error("Không tìm thấy nội dung Xbookcn");
        var html = String(body.html()).replace(/<!--[\s\S]*?-->/g, "").replace(/<a name="more"><\/a>/gi, "");
        var plain = clean(body.text());
        if (plain.length < 20) return Response.error("Nội dung Xbookcn rỗng");
        return Response.success(html);
    } catch (error) {
        return Response.error("Lỗi Xbookcn truyện dài: " + String(error));
    }
}
