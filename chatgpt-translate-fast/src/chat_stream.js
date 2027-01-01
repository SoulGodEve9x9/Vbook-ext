load("client.js");

// Review/editor entry: messages JSON in, one assistant answer out via
// ai.emitToken. Same contract mf_bridge expects from the Muse version.
function execute(messagesJson, selectedModel) {
    var messages = [];
    try { messages = JSON.parse(messagesJson); } catch (e) { return Response.error("ai_error:bad_request"); }
    var parts = [];
    for (var i = 0; i < messages.length; i++) {
        var m = messages[i] || {};
        var content = typeof m.content === "string" ? m.content : JSON.stringify(m.content || "");
        if (!content) continue;
        parts.push((m.role ? String(m.role).toUpperCase() + ":\n" : "") + content);
    }
    if (!parts.length) return Response.error("ai_error:bad_request");
    var prompt = "You are the text engine of the user's reading app. Follow the SYSTEM and USER instructions below exactly. "
        + "Output only the requested result, no greeting or commentary. Do not browse the web or use tools.\n\n"
        + parts.join("\n\n");
    var choice = gptModelChoice(GPT_DEFAULT_LABEL, "", "");
    try {
        var label = localConfig.getItem(translationConfigKey("gpt_model")) || "";
        var slug = localConfig.getItem(translationConfigKey("gpt_custom_slug")) || "";
        var effort = localConfig.getItem(translationConfigKey("gpt_effort")) || "";
        choice = gptModelChoice(label || GPT_DEFAULT_LABEL, slug, effort);
    } catch (e2) {}
    var browser = Engine.newBrowser();
    try {
        try { ai.emitStatus(JSON.stringify({ type: "thinking" })); } catch (e3) {}
        var result = gptAsk(browser, prompt, choice, "", 300000);
        if (result.error) return Response.error("ai_error:chatgpt - " + result.error);
        if (!result.text) return Response.error("ai_error:empty");
        try { ai.emitToken(result.text); } catch (e4) {}
        return Response.success(result.text);
    } catch (e5) {
        return Response.error("ai_error:chatgpt - " + (e5 && e5.message ? e5.message : String(e5)));
    } finally {
        try { browser.close(); } catch (e6) {}
    }
}
