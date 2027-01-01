load("client.js");
load("prompts.js");
load("llm.js");

// Debug action: session + chosen model slug/effort. Never prints the token.
function execute() {
    var choice = llmChoice();
    Log.log("Model config: " + choice.label);
    Log.log("Mức suy nghĩ: " + choice.level);
    Log.log("Slug sẽ gửi: " + choice.slug);
    Log.log("thinking_effort: " + (choice.effort || "(không gửi — Tức Thì)"));
    var browser = Engine.newBrowser();
    try {
        var probe = gptProbe(browser, choice);
        Log.log("Phiên chatgpt.com: " + probe.session);
        Log.log("Gói tài khoản: " + (probe.plan || "(trang không báo)"));
        Log.log("URL: " + probe.url);
        if (probe.session === "signed-out") {
            Log.log("Chưa đăng nhập: mở mục hỗ trợ của extension và đăng nhập ChatGPT Plus trong trình duyệt vBook.");
        }
    } catch (e) {
        Log.log("Lỗi kiểm tra: " + (e && e.message ? e.message : String(e)));
    } finally {
        try { browser.close(); } catch (e2) {}
    }
    return Response.success("done");
}
