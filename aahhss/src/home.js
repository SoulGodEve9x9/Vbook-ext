var CATS = [["玄幻",1],["重生",2],["都市",3],["军史",4],["网游",5],["科幻",6],["灵异",7],["言情",8],["其他",9]];
function catTabs() {
    var data = [];
    for (var i = 0; i < CATS.length; i++) data.push({ title: CATS[i][0], input: "/list/" + CATS[i][1] + "/", script: "gen.js" });
    return data;
}
function execute() { return Response.success(catTabs()); }
