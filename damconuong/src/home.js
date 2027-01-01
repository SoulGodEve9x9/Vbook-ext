function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" }, {"title":"Mới cập nhật","input":"/","script":"search.js"},{"title":"Truyện tranh 18+","input":"/the-loai/truyen-tranh-18","script":"search.js"}]);
}
