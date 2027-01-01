// Runs after the unmodified v12 translation call. Do not wrap the main
// client's lock, session store, WebView or prompt in another adapter.
function mfSwitch(config,key,otherwise) {
    try {
        var value=config.getItem(key,otherwise?"true":"false");
        if(value===true || value===1 || value==="1" || value==="true")return true;
        if(value===false || value===0 || value==="0" || value==="false")return false;
    } catch(ignored){}
    return otherwise;
}
function mfTraceBase(state,started,parsed,route) {
    if(!state.log)return;
    state.baseMs=Math.max(0,Date.now()-started);
    // Read only the metrics which the original adapter already collected.
    try {
        var old=mfResponse(cacheStorage.getItem("mf.elapsed.1")||"");
        if(old && old.start>=started && old.start<=Date.now() && old.elapsed>=0) {
            state.phase=old.prompt>=0?"prompt":old.session>=0?"session":
                old.ready>=0?"ready":old.opened>=0?"open":old.busy>0?"busy":"unknown";
        }
    } catch(ignored) {}
    if(parsed && parsed.code!==0) {
        var e=String(parsed.data||parsed.error||parsed.message||"").toLowerCase();
        state.cause=/đăng nhập|not logged|sign in|login|unauthorized|\b401\b/.test(e)?"auth":
            /quota|giới hạn|rate limit|\b429\b/.test(e)?"quota":
            /timeout|timed out|hết thời gian|quá thời gian/.test(e)?"timeout":
            /network|kết nối|socket|offline/.test(e)?"network":"other";
    }
    // Never copy the id, a token, a prompt or any book text into the report.
    if(state.keep && route && route.slot)state.link=mfBookLink(route)?"present":"absent";
}
function mfPostProcess(raw,draft,s,ask) {
    var best=draft,localStart=Date.now();
    s.status="guard";
    try {
        var stage=mfRemoveLead(raw,draft,s);
        if(!s.on) {
            // v24: polish off means off — only a clear preface/meta note
            // is stripped. No inline restore, no replay cut, and never
            // fail the whole chapter over a meta note.
            s.sourceRows=mfLines(raw);s.corrected=Object.create(null);
            if(s.unsafe || !stage){s.unsafe=false;s.preambleOnly=false;stage=draft;s.leadMoves=null;}
            s.moves=s.leadMoves?[s.leadMoves]:[];
            best=mfPreNote(raw,stage,s);
            var marker=mfMetaAt(best);
            if(marker>=0 && mfMetaAt(raw)<0) {
                var left=mfLeftBlock(best,marker);
                if(mfLines(left).length>=s.sourceRows.length)best=left;
            }
            s.status="off";
            s.localMs=Math.max(0,Date.now()-localStart);
            if(s.log)s.left=mfHasHan(best)||best.indexOf("&#")>=0?Object.keys(mfFindRuns(best).lines).length:0;
            return best;
        }
        if(!stage || s.unsafe)return "";
        var cleaned=mfCleanDraft(raw,stage,s);
        if(s.leadMoves)s.moves.unshift(s.leadMoves);
        if(!cleaned || s.unsafe)return "";
        best=cleaned;
        best=mfCleanInline(raw,best,s);
        s.localMs=Math.max(0,Date.now()-localStart);
        if(s.recoveredInline) {
            // v23 belt-and-braces: never hand back a rescued text that is
            // short on both lines and sentences versus the source.
            if(mfLines(best).length<mfLines(raw).length &&
                    mfSentenceCount(mfVisible(best))<mfSentenceCount(mfVisible(raw))) {
                s.unsafe=true;return "";
            }
            s.status="local";
            if(s.log)s.han=s.left=Object.keys(mfFindRuns(best).lines).length;
            return best;
        }
        if(!s.on) {
            // The original translator owns retry_untranslated_chinese here.
            // Never issue another correction request for the same text.
            s.status="off";
            if(s.log)s.left=mfHasHan(best)||best.indexOf("&#")>=0?Object.keys(mfFindRuns(best).lines).length:0;
            return best;
        }
        // v24: the original side publishes matched translation-memory
        // terms on a global (separate factory scope); hand them to the
        // review pass so it cannot rename locked terms.
        try {
            var mfGlobal=(function(){return this;})();
            if(mfGlobal && mfGlobal.mfLastMemoryTerms && mfGlobal.mfLastMemoryTerms.length)
                s.memoryTerms=mfGlobal.mfLastMemoryTerms;
        } catch(ignoreMemoryTerms){}
        best=mfFixAddress(raw,best);
        best=mfFastReview(raw,best,s,ask);
        best=mfFixAddress(raw,best);
        return best;
    } catch(ignored) {
        // A failed optional stage must not undo the last complete text.
        s.noMap=true;
        if(!s.on){s.unsafe=false;s.status="off";return draft;}
        if(s.status==="guard" && mfMetaAt(draft)>=0 && mfMetaAt(raw)<0) {
            s.unsafe=true;return "";
        }
        s.status="failed";
        return best;
    } finally {
        if(s.log && !s.unsafe && best) {
            var a=Date.now();
            try {s.quality=best===s.scannedText && s.scanned?s.scanned:mfAuditResult(raw,best,s);}catch(ignoredAudit){s.quality={skipped:true};}
            s.localMs=(s.localMs||0)+Math.max(0,Date.now()-a);
        }
    }
}
function mfPackText(first,parsed,draft,updated,s) {
    if(updated===draft)return first;
    if(typeof parsed.data==="string")parsed.data=updated;
    else {
        var data=parsed.data;
        data.text=updated;
        if(data.segments) {
            var kept=[];
            try {
                kept=s.noMap || !Array.isArray(data.segments) ? []:data.segments;
                for(var i=0;i<s.moves.length && kept.length;i++)kept=mfMoveSegments(kept,s.moves[i]);
                kept=kept.filter(function(seg){return seg && (seg.trans_start||0)+seg.trans_len<=updated.length;});
            } catch(ignore){kept=[];}
            if(kept.length)data.segments=kept;
            else delete data.segments;
        }
    }
    return typeof first==="string"?JSON.stringify(parsed):parsed;
}
