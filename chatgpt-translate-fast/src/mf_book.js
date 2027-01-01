// Review routing: the review request runs in a fresh ChatGPT chat, so no
// per-book slot has to be followed or guarded here.
function mfBookRoute(state, to) {
    return { state: state, slot: "", busy: "", previous: "", next: "" };
}
function mfReviewEngine(engine, route) { return engine; }
