load('config.js');
function execute() {
    let data = fetchJson(searchUrl("mediatype:audio AND collection:librivoxaudio", 1));
    if (!data) return Response.error("Không tải được Internet Archive");
    return Response.success([
        { id: "top", type: "grid", title: "LibriVox Audio", items: docItems(data.response.docs || []).slice(0, 10) },
        { id: "more", type: "grid", title: "Tất cả", script: "search.js", input: "collection:librivoxaudio" }
    ]);
}
