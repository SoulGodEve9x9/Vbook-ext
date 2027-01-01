// ChatGPT web client: runs inside the app WebView on chatgpt.com, where the
// user is signed in with their Plus account. The page itself mints the
// Sentinel/Turnstile tokens when it sends, so this client hooks fetch,
// rewrites model + thinking_effort in the outgoing /backend-api/f/conversation
// body, types the prompt into the composer, clicks send, and reads the SSE
// stream the page receives. No API key, no token leaves the page.

var GPT_HOME = "https://chatgpt.com/";

// Model choices shown in config. slug = ChatGPT web model slug sent in the
// conversation body; effort = root thinking_effort value ("" = omit, the
// Instant lane). Web slugs observed Dec 2026: Instant gpt-6-2, thinking
// gpt-6-2-thinking-wm; effort ladder min < standard < extended < max.
var GPT_MODELS = [
    { label: "GPT 6.2 Tức Thì", slug: "gpt-6-2", effort: "" },
    { label: "GPT 6.2 Trung Bình", slug: "gpt-6-2-thinking-wm", effort: "standard" },
    { label: "GPT 6.2 Cao", slug: "gpt-6-2-thinking-wm", effort: "extended" },
    { label: "GPT 6 Tức Thì", slug: "gpt-6", effort: "" },
    { label: "GPT 5.6 Sol Tức Thì", slug: "gpt-5-6", effort: "" },
    { label: "Tuỳ chỉnh (slug bên dưới)", slug: "", effort: "" }
];
var GPT_DEFAULT_LABEL = "GPT 6.2 Tức Thì";

function gptModelChoice(label, customSlug, customEffort) {
    var chosen = GPT_MODELS[0];
    for (var i = 0; i < GPT_MODELS.length; i++) {
        if (GPT_MODELS[i].label === label) { chosen = GPT_MODELS[i]; break; }
    }
    var slug = chosen.slug;
    var effort = chosen.effort;
    if (customSlug && String(customSlug).trim()) slug = String(customSlug).trim();
    if (customEffort && String(customEffort).trim() && String(customEffort).trim() !== "Mặc định theo model") {
        effort = String(customEffort).trim();
        if (effort === "Không gửi") effort = "";
    }
    if (!slug) slug = "gpt-6-2";
    return { label: chosen.label, slug: slug, effort: effort };
}

// Parse SSE payloads of /backend-api/f/conversation (v1 delta encoding and
// the older full-message shape), accumulating onto state.
function gptSseApply(state, dataText) {
    var lines = String(dataText || "").split(/\r?\n/);
    for (var i = 0; i < lines.length; i++) {
        var line = lines[i];
        if (line.indexOf("data:") !== 0) continue;
        var payload = line.substring(5).trim();
        if (!payload) continue;
        if (payload === "[DONE]") { state.done = true; continue; }
        var obj = null;
        try { obj = JSON.parse(payload); } catch (e) { continue; }
        if (!obj || typeof obj !== "object") continue;
        if (obj.conversation_id) state.conversationId = obj.conversation_id;
        if (obj.error) {
            state.error = typeof obj.error === "string" ? obj.error
                : (obj.error.message || obj.error.code || JSON.stringify(obj.error));
        }
        if (obj.type === "message_marker" && obj.marker === "last_token") state.done = true;
        var msg = obj.message || (obj.v && obj.v.message) || null;
        if (msg) {
            if (msg.metadata && (msg.metadata.resolved_model_slug || msg.metadata.model_slug)) {
                state.resolvedSlug = msg.metadata.resolved_model_slug || msg.metadata.model_slug;
            }
            if (msg.author && msg.author.role === "assistant" && msg.content && msg.content.parts) {
                var joined = "";
                for (var p = 0; p < msg.content.parts.length; p++) {
                    if (typeof msg.content.parts[p] === "string") joined += msg.content.parts[p];
                }
                if (joined.length >= state.text.length) state.text = joined;
            }
            if (msg.status === "finished_successfully" || msg.end_turn) state.done = true;
        }
        if (obj.o === "append" && typeof obj.v === "string" && String(obj.p || "").indexOf("parts") >= 0) {
            state.text += obj.v;
        }
        if (obj.o === "patch" && obj.v && obj.v.length) {
            for (var k = 0; k < obj.v.length; k++) gptSseApply(state, "data: " + JSON.stringify(obj.v[k]));
        }
    }
    return state;
}

function gptErrorMessage(status, bodyText) {
    var body = String(bodyText || "");
    if (status === 401 || /unauthorized|token_expired|please log in/i.test(body)) {
        return "ChatGPT: chưa đăng nhập hoặc phiên hết hạn. Mở mục hỗ trợ của extension, đăng nhập tài khoản Plus trong trình duyệt vBook rồi dịch lại.";
    }
    if (status === 429 || /rate.?limit|too many|usage limit/i.test(body)) {
        return "ChatGPT: đã chạm giới hạn Plus cho model/mức suy nghĩ này. Chờ ít phút hoặc chuyển về GPT 6.2 Tức Thì.";
    }
    if (status === 403 && /model|entitlement|not available|subscription/i.test(body)) {
        return "ChatGPT: tài khoản không có quyền dùng model đã chọn. Kiểm tra gói Plus hoặc đổi model/slug trong config.";
    }
    if (status === 403) {
        return "ChatGPT: bị chặn kiểm tra chống bot (403). Mở chatgpt.com trong trình duyệt vBook, gửi thử một tin nhắn rồi dịch lại.";
    }
    return "ChatGPT: lỗi HTTP " + status + (body ? " — " + body.substring(0, 200) : "");
}

// In-page program. Runs in the page (modern JS allowed there). It only
// reports state through window.__gptf; the extension polls it with callJs.
function gptPageProgram(slug, effort) {
    return "(function(){"
        + "if(window.__gptf&&window.__gptf.hooked)return 'already';"
        + "var S=window.__gptf={hooked:true,done:false,error:'',status:0,raw:'',sentModel:'',sentEffort:'',session:'unknown',plan:''};"
        + "var SLUG=" + JSON.stringify(slug) + ",EFFORT=" + JSON.stringify(effort) + ";"
        + "var origFetch=window.fetch;"
        + "window.fetch=function(input,init){"
        + "  var url=typeof input==='string'?input:(input&&input.url)||'';"
        + "  var isConv=url.indexOf('/backend-api/f/conversation')>=0&&url.indexOf('/prepare')<0;"
        + "  if(isConv&&init&&typeof init.body==='string'){"
        + "    try{var b=JSON.parse(init.body);b.model=SLUG;S.sentModel=SLUG;"
        + "      if(EFFORT){b.thinking_effort=EFFORT;S.sentEffort=EFFORT;}else{delete b.thinking_effort;}"
        + "      init=Object.assign({},init,{body:JSON.stringify(b)});}catch(e){}"
        + "  }"
        + "  var p=origFetch.call(this,input,init);"
        + "  if(isConv){p.then(function(resp){S.status=resp.status;"
        + "    try{var clone=resp.clone();var reader=clone.body.getReader();var dec=new TextDecoder();"
        + "      (function pump(){reader.read().then(function(r){if(r.done){S.done=true;return;}"
        + "        S.raw+=dec.decode(r.value,{stream:true});pump();}).catch(function(e){S.error=String(e);S.done=true;});})();"
        + "    }catch(e){S.error=String(e);}"
        + "  }).catch(function(e){S.error=String(e);S.done=true;});}"
        + "  return p;"
        + "};"
        + "fetch('/api/auth/session',{credentials:'include'}).then(function(r){return r.json();})"
        + "  .then(function(j){S.session=j&&j.accessToken?'signed-in':'signed-out';"
        + "    S.plan=(j&&j.account&&(j.account.planType||j.account.plan_type))||'';})"
        + "  .catch(function(){S.session='unknown';});"
        + "return 'hooked';"
        + "})()";
}

function gptPageSend(prompt) {
    return "(function(){"
        + "var S=window.__gptf;if(!S)return 'no-hook';"
        + "var box=document.querySelector('#prompt-textarea')||document.querySelector('div[contenteditable=\"true\"]')||document.querySelector('textarea');"
        + "if(!box)return 'no-composer';"
        + "box.focus();"
        + "var text=" + JSON.stringify(prompt) + ";"
        + "if(box.tagName==='TEXTAREA'){"
        + "  var setter=Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype,'value').set;"
        + "  setter.call(box,text);box.dispatchEvent(new Event('input',{bubbles:true}));"
        + "}else{"
        + "  document.execCommand('selectAll',false,null);"
        + "  document.execCommand('insertText',false,text);"
        + "}"
        + "return 'filled:'+((box.innerText||box.value||'').length);"
        + "})()";
}

function gptPageClickSend() {
    return "(function(){"
        + "var btn=document.querySelector('[data-testid=\"send-button\"]')"
        + "||document.querySelector('button[aria-label*=\"Send\"]')"
        + "||document.querySelector('button[aria-label*=\"Gửi\"]');"
        + "if(!btn)return 'no-send-button';"
        + "if(btn.disabled)return 'send-disabled';"
        + "btn.click();return 'sent';"
        + "})()";
}

function gptPageState() {
    return "(function(){var S=window.__gptf||{};"
        + "var dom='';var nodes=document.querySelectorAll('[data-message-author-role=\"assistant\"]');"
        + "if(nodes.length)dom=nodes[nodes.length-1].innerText||'';"
        + "var stop=!!document.querySelector('[data-testid=\"stop-button\"]');"
        + "return JSON.stringify({done:!!S.done,error:S.error||'',status:S.status||0,"
        + "raw:(S.raw||'').slice(-400000),dom:dom,stop:stop,session:S.session||'unknown',"
        + "plan:S.plan||'',sentModel:S.sentModel||'',sentEffort:S.sentEffort||'',"
        + "url:location.href});})()";
}

function gptCallJs(browser, code, timeout) {
    var reply = browser.callJs(code, timeout || 10000);
    if (!reply) return "";
    var text = typeof reply.text === "function" ? reply.text() : String(reply);
    return text == null ? "" : String(text);
}

// Ask ChatGPT once. conversationId "" starts a new chat; otherwise the kept
// chat is reopened so the model remembers earlier chapters of the book.
// Returns {text, conversationId, resolvedSlug, error}.
function gptAsk(browser, prompt, choice, conversationId, timeoutMs) {
    var deadline = Date.now() + (timeoutMs && timeoutMs > 60000 ? timeoutMs : 300000);
    var url = conversationId ? "https://chatgpt.com/c/" + conversationId : GPT_HOME;
    browser.launch(url, 30000);
    gptCallJs(browser, gptPageProgram(choice.slug, choice.effort), 10000);
    sleep(1200);
    var pre = {};
    try { pre = JSON.parse(gptCallJs(browser, gptPageState(), 10000) || "{}"); } catch (e) {}
    if (pre.session === "signed-out") {
        return { text: "", conversationId: conversationId || "", resolvedSlug: "",
            error: gptErrorMessage(401, "") };
    }
    var filled = gptCallJs(browser, gptPageSend(prompt), 15000);
    if (filled.indexOf("filled:") !== 0) {
        return { text: "", conversationId: conversationId || "", resolvedSlug: "",
            error: "ChatGPT: không thấy ô nhập tin nhắn (" + filled + "). Có thể chưa đăng nhập hoặc trang đổi giao diện; mở chatgpt.com trong trình duyệt vBook kiểm tra rồi thử lại." };
    }
    sleep(600);
    var clicked = gptCallJs(browser, gptPageClickSend(), 10000);
    if (clicked !== "sent") {
        return { text: "", conversationId: conversationId || "", resolvedSlug: "",
            error: "ChatGPT: không bấm được nút gửi (" + clicked + ")." };
    }
    var state = { text: "", conversationId: conversationId || "", resolvedSlug: "", done: false, error: "" };
    var lastDom = "", stableSince = Date.now(), lastRawLen = 0;
    while (Date.now() < deadline) {
        sleep(1500);
        var snap = {};
        try { snap = JSON.parse(gptCallJs(browser, gptPageState(), 15000) || "{}"); } catch (e2) { continue; }
        if (snap.status && snap.status >= 400) {
            return { text: "", conversationId: state.conversationId, resolvedSlug: "",
                error: gptErrorMessage(snap.status, snap.raw || snap.error) };
        }
        if (snap.raw && snap.raw.length !== lastRawLen) {
            lastRawLen = snap.raw.length;
            var fresh = { text: "", conversationId: state.conversationId, resolvedSlug: "", done: false, error: "" };
            gptSseApply(fresh, snap.raw);
            if (fresh.text) state.text = fresh.text;
            if (fresh.conversationId) state.conversationId = fresh.conversationId;
            if (fresh.resolvedSlug) state.resolvedSlug = fresh.resolvedSlug;
            if (fresh.error) state.error = fresh.error;
            if (fresh.done) state.done = true;
        }
        if (snap.url) {
            var m = String(snap.url).match(/\/c\/([0-9a-f-]{20,})/i);
            if (m) state.conversationId = m[1];
        }
        if (state.done && state.text) break;
        if (snap.dom && snap.dom !== lastDom) { lastDom = snap.dom; stableSince = Date.now(); }
        if (!state.text && lastDom && !snap.stop && Date.now() - stableSince > 6000) {
            state.text = lastDom;
            break;
        }
        if (snap.error && !state.text) {
            return { text: "", conversationId: state.conversationId, resolvedSlug: "",
                error: "ChatGPT: " + snap.error };
        }
    }
    if (!state.text && lastDom) state.text = lastDom;
    if (!state.text) {
        return { text: "", conversationId: state.conversationId, resolvedSlug: state.resolvedSlug,
            error: state.error ? "ChatGPT: " + state.error
                : "ChatGPT: chờ quá lâu chưa có câu trả lời. Kiểm tra đăng nhập Plus và giới hạn model rồi thử lại." };
    }
    return { text: state.text.trim(), conversationId: state.conversationId,
        resolvedSlug: state.resolvedSlug, error: "" };
}

// Session/model probe for the debug action. Never returns the token.
function gptProbe(browser, choice) {
    browser.launch(GPT_HOME, 30000);
    gptCallJs(browser, gptPageProgram(choice.slug, choice.effort), 10000);
    sleep(1500);
    var snap = {};
    try { snap = JSON.parse(gptCallJs(browser, gptPageState(), 10000) || "{}"); } catch (e) {}
    return {
        session: snap.session || "unknown",
        plan: snap.plan || "",
        slug: choice.slug,
        effort: choice.effort || "(không gửi — Tức Thì)",
        url: snap.url || GPT_HOME
    };
}
