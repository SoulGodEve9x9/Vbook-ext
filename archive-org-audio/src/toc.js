load('config.js');
function execute(url) {
    let id = identifierOf(url);
    let data = metadata(id);
    let files = mp3Files(data);
    if (!files.length) return Response.error("Không tìm thấy audio");
    let tracks = [];
    for (let i = 0; i < files.length; i++) {
        tracks.push({ name: files[i].replace(/\.mp3$/i, ""),
            url: BASE_URL + "/download/" + id + "/" + encodeURIComponent(files[i]) });
    }
    return Response.success(tracks);
}
