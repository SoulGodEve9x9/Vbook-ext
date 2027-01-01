load('config.js');
function execute(url) {
    let id = identifierOf(url);
    let data = metadata(id);
    if (!data || !data.metadata) return Response.error("Không tải được chi tiết");
    let m = data.metadata;
    return Response.success({
        name: m.title || id, author: m.creator || "",
        cover: BASE_URL + "/services/img/" + id,
        description: stripTags(m.description || ""),
        url: BASE_URL + "/details/" + id, type: "audio", format: "album", ongoing: false
    });
}
