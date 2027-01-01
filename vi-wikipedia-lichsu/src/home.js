load('config.js');
function execute() {
    let tabs = [{ title: "Trang chủ", input: "", script: "explore.js", type: "explore" }];
    for (let i = 0; i < HOME_TABS.length; i++)
        tabs.push({ title: HOME_TABS[i].title, input: HOME_TABS[i].input, script: "search.js" });
    return Response.success(tabs);
}
