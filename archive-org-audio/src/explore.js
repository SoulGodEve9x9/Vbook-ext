load('config.js');
// Fanqie-style audio discover page from Internet Archive collections
// (creator on each item), collection chips and category shelves.
function moreList(name, input) { return { type: "list", name: name, script: "search.js", input: input }; }
function execute() {
    let data = fetchJson(searchUrl("mediatype:audio AND collection:librivoxaudio", 1));
    if (!data || !data.response) return Response.error("Không tải được Internet Archive");
    let cols = [["LibriVox Audio", "collection:librivoxaudio"],
        ["Audio Books & Poetry", "collection:audio_bookspoetry"],
        ["Truyện tiếng Việt", "language:vie AND mediatype:audio"]];
    return Response.success([
        { id: "featured", title: "Biên tập đề cử", subtitle: "LibriVox Audio trên Internet Archive · Tác giả trên từng mục",
            type: "horizontal_list", shape: "square", items: docItems(data.response.docs || []).slice(0, 12),
            more: moreList("LibriVox Audio", "collection:librivoxaudio") },
        { id: "collections", title: "Bộ sưu tập", subtitle: "Chọn theo bộ sưu tập", type: "chip",
            items: cols.map(function (c) { return { name: c[0], action: moreList(c[0], c[1]) }; }) },
        { id: "poetry", title: "Audio Books & Poetry", subtitle: "Sách nói và thơ", type: "horizontal_list", shape: "square",
            script: "search.js", input: "collection:audio_bookspoetry",
            more: moreList("Audio Books & Poetry", "collection:audio_bookspoetry") },
        { id: "viet", title: "Truyện tiếng Việt", subtitle: "Audio tiếng Việt trên Internet Archive", type: "grid", shape: "square",
            script: "search.js", input: "language:vie AND mediatype:audio",
            more: moreList("Truyện tiếng Việt", "language:vie AND mediatype:audio") }
    ]);
}
