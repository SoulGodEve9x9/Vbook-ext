// Fanqie-style discover outline reusing this app's real home/genre inputs;
// section items load through the existing search.js listing. Login/config
// handling is untouched.
function moreList(name, input) { return { type: "list", name: name, script: "search.js", input: input }; }
function execute() {
    return Response.success([
        { id: "featured", title: "Biên tập đề cử", subtitle: "Novels · Truyện đề cử trên Wuxiaworld", type: "horizontal_list", script: "search.js", input: "/novels", more: moreList("Novels", "/novels") },
        { id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn", type: "chip", items: [{ name: "Fantasy", action: moreList("Fantasy", "/novels/?genre=Fantasy") }, { name: "Action", action: moreList("Action", "/novels/?genre=Action") }, { name: "Xuanhuan", action: moreList("Xuanhuan", "/novels/?genre=Xuanhuan") }, { name: "Comedy", action: moreList("Comedy", "/novels/?genre=Comedy") }] },
        { id: "shelf-0", title: "Fantasy", subtitle: "Truyện thuộc mục Fantasy", type: "horizontal_list", script: "search.js", input: "/novels/?genre=Fantasy", more: moreList("Fantasy", "/novels/?genre=Fantasy") },
        { id: "shelf-1", title: "Cultivation", subtitle: "Truyện thuộc mục Cultivation", type: "grid", script: "search.js", input: "/novels/?genre=Cultivation", more: moreList("Cultivation", "/novels/?genre=Cultivation") }
    ]);
}
