load("mf_core.js");
load("mf_prose.js");
load("mf_catalog.js");
load("mf_review.js");
load("mf_bridge.js");

// Each include is top-level in the entry file for vBook's single expansion pass.
function mfChatFactory(Engine, sleep, localStorage, cacheStorage, ai, gpt_session) {
    function load(name) {}
    load("client.js");
    load("tools.js");
    load("chat_stream.js");
    return execute;
}

load("mf_language.js");
load("mf_guard.js");
load("mf_repeat.js");
load("mf_inline.js");
load("mf_local.js");
load("mf_quality.js");
load("mf_preface.js");
load("mf_fast_review.js");
load("mf_fix.js");
load("mf_post.js");
load("mf_book.js");

function execute(text, from, to, source, model, style) {
    var start=Date.now(), active=mfIsChapter(text,from,to,source,model);
    var state=mfOptions(), config=typeof localConfig==="undefined" || !localConfig ? mfMemory() : localConfig;
    var story=mfIsMuseStory(source,model);
    // The mf prompt is Chinese->Vietnamese only; never leak it into other
    // language pairs, where the native prompt stays in charge.
    var zhVi=story && mfIsZhVi(from,to);
    state.inputChars=typeof text==="string"?text.length:0;
    state.inputLines=typeof text==="string" && text?text.split(/\r\n|\r|\n/).length:0;
    if (zhVi) mf22Use(state,config);
    function make(Engine, sleep, localStorage, localConfig) {
        function load(name) {}
        load("baidu.js");
        load("prompts.js");
        load("client.js");
        load("llm.js");
        load("translate.js");
        return execute;
    }
    function original(engine, pause, store) {
        return make(engine,pause,store,zhVi ? mfWithPrompt(config,state,active) : config);
    }
    try {
        var first=mfRun("translate",arguments,original,Engine,sleep,localStorage);
    } catch(error) {
        if(active) {
            state.status="first";
            mfTraceBase(state,start,null,null);
            mfSaveReview(state,start);
        }
        throw error;
    }
    if(!active)return mfTitleResponse(first,text,from,to,source,model);
    var parsed=mfResponse(first);
    try {
        state.keep=mfSwitch(config,"keep_side_chat",true);
        state.retry=mfSwitch(config,"retry_untranslated_chinese",typeof localConfig!=="undefined" && !!localConfig);
        var route=mfBookRoute(state,to);
        mfTraceBase(state,start,parsed,route);
        if(!parsed || parsed.code!==0){state.status="first";return first;}
        var data=parsed.data,draft=typeof data==="string"?data:data && data.text;
        if(typeof draft!=="string" || !draft.trim()){state.status="first";state.cause="empty";return first;}
        var context=state.keep && !state.turbo?{}:null;
        var updated=mfPostProcess(text,draft,state,state.turbo?null:function(messages){
            var session=config.getItem("gpt_session","")||"";
            return mfAskReview(messages,session,"",context,route);
        });
        if(state.unsafe || !updated) {
            state.status="guard";
            if(state.preambleOnly)return Response.error("ChatGPT chỉ gửi lời dẫn, chưa có bản dịch. Hãy tải lại chương.");
            return Response.error("ChatGPT trả lời lẫn ghi chú và thiếu nội dung. Hãy tải lại chương để nhận bản đầy đủ.");
        }
        return mfPackText(first,parsed,draft,updated,state);
    } finally {mfSaveReview(state,start);}
}
