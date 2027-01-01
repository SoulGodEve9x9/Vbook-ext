function mfIsMuseStory(source,model) {
    return source==="chapterContent" && (!model || /^(?:gpt|chatgpt)(?:$|[-_.])/i.test(String(model)));
}
function mfIsZhVi(from,to) {
    if (!/^vi(?:$|[-_]|etnamese$)/i.test(String(to || ""))) return false;
    if (from && !/^(?:auto|zh(?:[-_][a-z0-9_-]+)?|zho|chi|cn|chinese|中文|汉语|漢語|简体|繁體|繁体)$/i.test(String(from))) return false;
    return true;
}
function mfIsChapter(text, from, to, source, model) {
    if (!mfIsMuseStory(source,model) || !mfIsZhVi(from,to)) return false;
    return typeof text === "string" && mfHasHan(mfVisible(text));
}
// Native config keys gain a g<generation>_ prefix after "restore defaults".
function mfConfigKeyName(key) {
    return String(key).replace(/([a-z])([A-Z])/g,"$1_$2").toLowerCase().replace(/^g[0-9]+_/,"");
}

// The provider asks separately for per-book rules and its system template.
// Use only the template for the shared prompt, regardless of read order.
function mfWithPrompt(base,state,reviewable) {
    var view=Object.create(base);
    view.getItem=function(key){
        var k=mfConfigKeyName(key);
        if(reviewable && state.on && /(?:^|[^a-z])retry_untranslated_chinese(?:$|[^a-z])/.test(k))return "false";
        if(k==="system_prompt"){
            if(!state.template)state.template=mfTemplate(state.prose,reviewable && state.on);
            state.carrier="template";
            return state.template;
        }
        var value=base.getItem.apply(base,arguments);
        // Suppress only the native *learning request* for this translation.
        // Reading the memory and the user's saved switch are untouched.
        if(reviewable && state.on && /(?:^|[^a-z])auto_translation_memory(?:$|[^a-z])/.test(k)){
            var enabled=value===true || value==="true" || value===1 || value==="1";
            if(state.turbo || state.smart){
                if(enabled)state.learningHeld=true;
                return "false";
            }
            if(enabled)state.learningOn=true;
        }
        if(/^(?:custom_instruction|extra_instruction|additional_instruction)s?(?:_|$)/.test(k) && typeof value==="string" &&
            value.trim() && value!=="true" && value!=="false"){
            state.bookRules=mfJoinRules(state.bookRules||"",value.trim());
        }
        return value;
    };
    if(typeof base.getAll==="function")view.getAll=function(){
        var all=base.getAll.apply(base,arguments);
        if(!all || typeof all!=="object")return all;
        var out={},key;
        for(key in all)if(Object.prototype.hasOwnProperty.call(all,key))out[key]=all[key];
        for(key in out){
            if(!Object.prototype.hasOwnProperty.call(out,key))continue;
            // Reuse getItem so template, book rules and learning holds apply
            // identically whichever read path the native client takes.
            try { out[key]=view.getItem(key); } catch(ignored){}
        }
        return out;
    };
    function forward(name) {
        if(typeof base[name]==="function")view[name]=function(){return base[name].apply(base,arguments);};
    }
    ["setItem","removeItem","clear","reportApiKey"].forEach(forward);
    return view;
}

// Keep vBook's source mappings on untouched rows, including rows shifted
// by a longer edit above them. No mapping can be assumed inside an edited row.
function mfMoveSegments(segments,ranges) {
    if (!Array.isArray(segments) || !ranges) return [];
    var out=[], n=0, delta=0, previous=-1;
    for (var i=0;i<segments.length;++i) {
        var seg=segments[i];
        if (!seg || typeof seg.trans_len!=="number" || seg.trans_len<=0) continue;
        var at=seg.trans_start==null?0:seg.trans_start;
        if (typeof at!=="number" || at<0) continue;
        if (at<previous) { n=0; delta=0; }
        previous=at;
        while (n<ranges.length && ranges[n].end<=at) { delta+=ranges[n].delta; ++n; }
        if (n<ranges.length && at+seg.trans_len>ranges[n].start) continue;
        var shifted={};
        for (var k in seg) if (Object.prototype.hasOwnProperty.call(seg,k)) shifted[k]=seg[k];
        shifted.trans_start=at+delta;
        out.push(shifted);
    }
    return out;
}
