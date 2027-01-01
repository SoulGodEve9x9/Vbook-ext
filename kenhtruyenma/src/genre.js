load('config.js');
function execute() {
    let out = [];
    for (let i = 0; i < CATS.length; i++) out.push({ title: CATS[i].title, input: CATS[i].input, script: "search.js" });
    return Response.success(out);
}
