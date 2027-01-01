load('config.js');
function execute() {
    let data = fetchJson(BASE_URL + "/tags.json");
    let out = [{ title: "Hottest", input: "/hottest", script: "search.js" },
               { title: "Newest", input: "/newest", script: "search.js" }];
    if (data && data.length) {
        for (let i = 0; i < data.length && i < 40; i++) {
            out.push({ title: data[i].tag, input: "/t/" + data[i].tag, script: "search.js" });
        }
    }
    return Response.success(out);
}
