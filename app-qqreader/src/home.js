load('config.js');
function execute() { let tabs = [{ title: "Khám phá", input: "", script: "explore.js", type: "explore" }];
    for (let i = 0; i < GENRES.length; i++) tabs.push(GENRES[i]);
    return Response.success(tabs); }
