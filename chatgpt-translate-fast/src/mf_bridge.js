// The v12 editor uses its bundled AI entry point. Share transient state
// between correction and polishing only for this request. Keep each output
// collector separate, so no previous stream can be appended to the next.
function mfMemory() {
    var map=Object.create(null);
    return {
        getItem:function(k, fallback){return Object.prototype.hasOwnProperty.call(map,k) ? map[k] : (fallback == null ? null : fallback);},
        setItem:function(k,v){map[k]=v;},
        removeItem:function(k){delete map[k];},
        clear:function(){map=Object.create(null);}
    };
}
function mfCollect(statusHost) {
    var buffer=[], size=0, failed=false;
    return {
        ai:{
            getToolList:function(){return [];},
            executeTool:function(){return {error:"disabled"};},
            emitToken:function(t){
                if (typeof t!=="string") return;
                size += t.length;
                if (size>200000) { failed=true; return; }
                buffer.push(t);
            },
            emitStatus:function(s){
                if (statusHost && typeof statusHost.emitStatus==="function") {
                    try { statusHost.emitStatus(s); } catch (ignored) {}
                }
                try {
                    var event = typeof s==="string" ? JSON.parse(s) : s;
                    if (event && event.type==="error") failed=true;
                } catch (ignored2) {}
            }
        },
        read:function(raw) {
            var r=mfResponse(raw);
            if (failed || !r || r.code!==0) return "";
            return size ? buffer.join("") : (typeof r.data==="string" ? r.data : "");
        }
    };
}
function mfAskReview(messages, session, model, context, route) {
    if(route && route.state.skip)return "";
    var bucket=context||{};
    var output=mfCollect(null),storage=bucket.storage||(bucket.storage=mfMemory());
    var temp=bucket.cache||(bucket.cache=mfMemory());
    function original(engine,pause,store) {
        var adapter=route?mfReviewEngine(engine,route):engine;
        return mfChatFactory(adapter,pause,store,temp,output.ai,session);
    }
    var result=mfRun("review",[JSON.stringify(messages),model || ""],original,Engine,sleep,storage);
    return output.read(result);
}
function mfSaveReview(s, started) {
    if (!s.log) return;
    // Whitelist counters, never persist prompts, chapter text, cookies or replies.
    var report={at:started, total:Math.max(0,Date.now()-started), ms:s.ms||0, on:s.on,
        onlyHan:s.onlyHan, carrier:s.carrier||"", status:s.status||"failed",
        version:25, mode:s.mode,learningHeld:!!s.learningHeld,learningOn:!!s.learningOn,
        leftIds:s.leftIds||[],byRule:s.byRule||0,qtMiss:!!s.qtMiss,
        triggers:s.triggerCounts||null,unlocated:!!s.unlocated,
        prefaces:s.prefaces||0,preambleOnly:!!s.preambleOnly,byName:s.byName||0,reviewChars:s.reviewChars||0,
        auditFailed:!!s.auditFailed,qtError:!!s.qtError, localMs:s.localMs||0, quality:s.quality||null, restored:s.restored||0,
        localNotes:s.localNotes||0, headings:s.headings||0, alignedEcho:s.alignedEcho||0, savedRepeats:s.savedRepeats||0, inlineRows:s.inlineRows||0, baseMs:s.baseMs||0, phase:s.phase||"", cause:s.cause||"", link:s.link||"", keep:!!s.keep,
        linked:s.linked||0,confirmed:s.confirmed||0,changed:!!s.changed,skip:s.skip||"",
        temporary:s.temporary||0,disposed:s.disposed||0,disposeTimeout:s.disposeTimeout||0,
        inputChars:s.inputChars||0,inputLines:s.inputLines||0,promptWarning:s.promptWarning||"",
        duplicate:!!s.duplicate, meta:!!s.meta, recovered:s.corrected?Object.keys(s.corrected).length:0,
        retry:!!s.retry, before:s.before||0, rounds:s.rounds||0, fixed:s.fixed||0, qt:s.qt||0,
        capped:!!s.capped, repairError:!!s.repairError, repairMs:s.repairMs||0, requested:!!s.requested,
        han:s.initialLines||s.han||0, afterFix:s.afterFix||0, left:s.left||0, sent:s.sent||0, applied:s.applied||0, rejected:s.rejected||0};
    try { cacheStorage.setItem("mf.review.1",JSON.stringify(report)); } catch (ignored) {}
}
