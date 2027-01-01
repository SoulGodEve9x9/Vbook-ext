function execute() {
    return Response.success([
        { title: "LibriVox Audio", input: "collection:librivoxaudio", script: "search.js" },
        { title: "Audio Books & Poetry", input: "collection:audio_bookspoetry", script: "search.js" },
        { title: "Truyện tiếng Việt", input: "language:vie AND mediatype:audio", script: "search.js" }
    ]);
}
