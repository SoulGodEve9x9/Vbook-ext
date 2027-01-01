function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" }, {"title":"Truyện 18+","input":"/the-loai/18","script":"search.js"},{"title":"Trang chủ","input":"/","script":"search.js"}]);
}
