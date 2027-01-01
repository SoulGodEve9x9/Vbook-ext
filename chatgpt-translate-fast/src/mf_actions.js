// Reuse vBook's action list and visibility rules, including book-only actions.
function mfNativeActions(){
    function load(name){}
    load("prompts.js");
    load("client.js");
    load("llm.js");
    load("action.js");
    return execute;
}
function execute(){
    var raw=mfNativeActions().apply(null,arguments),out=raw;
    if(typeof raw==="string"){
        try{out=JSON.parse(raw);}catch(ignored){return raw;}
    }
    if(!out || out.code!==0 || !out.data)return raw;
    var a=out.data;
    if(a.restore_defaults)
        a.restore_defaults.description="Đặt lại prompt gốc. Giữ bộ nhớ dịch và kho prompt cá nhân.";
    if(a.analyze_translation_memory)
        a.analyze_translation_memory.description="Học từ chương này và các chương sau.";
    return typeof raw==="string"?JSON.stringify(out):out;
}
