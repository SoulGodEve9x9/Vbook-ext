load('config.js');

function execute(url) {
    try {
        var doc = getDoc(url);
        var titleNode = doc.select(".title-video").first();
        var name = titleNode ? clean(titleNode.text()) : "";
        if (!name) return Response.error("Không tìm thấy video PornTrex");
        var author = clean(doc.select(".video-info .block-user .username a").first().text());
        var cover = absolute(doc.select('meta[property="og:image"]').first().attr("content") || "");
        var description = clean(doc.select('meta[name="description"]').first().attr("content") || "");
        var genres = [], genreObjs = [], links = doc.select('.video-info a[href*="/categories/"]');
        for (var i = 0; i < links.size(); i++) {
            var g = clean(links.get(i).text());
            if (g && genres.indexOf(g) < 0) {
                genres.push(g);
                var m = String(links.get(i).attr("href") || "").match(/\/categories\/([a-z0-9-]+)\//);
                genreObjs.push({ title: g, input: m ? "/categories/" + m[1] + "/{page1}/" : g, script: "search.js" });
            }
        }
        return Response.success({
            name: name,
            author: author,
            cover: cover,
            description: description,
            detail: (author ? "Uploader: " + author + "<br>" : "") + (genres.length ? "Categories: " + genres.join(", ") + "<br>" : "") + description,
            url: url,
            type: "video",
            format: "series",
            ongoing: false,
            genres: genreObjs
        });
    } catch (error) {
        return Response.error("Lỗi PornTrex: " + String(error));
    }
}
