load('config.js');
function execute(url) {
    url = normalizeUrl(url.split("#")[0]);
    let data = fetchJson(BASE_URL + "/wp-json/wp/v2/posts?slug=" + encodeURIComponent(slugOf(url)) +
        "&_embed=wp:featuredmedia&_fields=link,title,excerpt,content,_links,_embedded");
    if (!data || !data.length) return Response.error("Không tải được chi tiết");
    let post = data[0];
    return Response.success({
        name: stripTags(post.title.rendered), cover: wpCover(post),
        description: stripTags(post.excerpt ? post.excerpt.rendered : ""),
        url: post.link, type: "audio", format: "album", ongoing: false
    });
}
