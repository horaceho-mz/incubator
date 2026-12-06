// Exercises Solo Grind "Start Farming" from "Blooket Hacks.js" against both
// solo.blooket.com/study function-component fibers and classic class-component stateNodes.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync("Blooket Hacks.js", "utf8");

const soloAt = source.indexOf('addMode("Solo Grind", null, Cheats.solo)');
assert.ok(soloAt !== -1, "Solo Grind is not registered without a logo");
assert.ok(soloAt < source.indexOf('addMode("Global"'), "Solo Grind is not first in the gamemode list");

const helperStart = source.indexOf("function getFiber(el)");
const helperEnd = source.indexOf("function isPhaserGame(v)", helperStart);
const start = source.indexOf("solo: [");
const end = source.indexOf("global: [", start);
assert.ok(helperStart !== -1 && helperEnd !== -1 && start !== -1 && end !== -1);

// --- 1. solo.blooket.com/study path ---
(async () => {
    let tickQueue = [];
    let rateTick = null;
    const sent = [];
    let nextCalls = 0;

    const q1First = { number: 8, text: "1+7658", answers: ["a", "b", "c", "d"], qType: "mc" };
    const q2 = { number: 9, text: "2+2", answers: ["3", "4", "5", "6"], qType: "mc" };
    const q1Repeat = { number: 8, text: "1+7658", answers: ["d", "c", "b", "a"], qType: "mc" };

    let resolveSubmit;
    const studyFiber = {
        return: null,
        child: null,
        sibling: null,
        memoizedProps: {
            currentIndex: 0,
            questions: [q1First],
            feedbacks: [],
            dontAdvanceQuestion: false,
            isLoading: false,
            sendAnswer: (ans) => {
                sent.push(ans);
                return new Promise((r) => { resolveSubmit = r; });
            },
            sendAnswerNext: () => {
                nextCalls++;
                const cur = studyFiber.memoizedProps;
                if (cur.currentIndex === 0) {
                    studyFiber.memoizedProps = { ...cur, currentIndex: 1, questions: [q1First, q2], feedbacks: cur.feedbacks };
                } else if (cur.currentIndex === 1) {
                    studyFiber.memoizedProps = { ...cur, currentIndex: 2, questions: [q1First, q2, q1Repeat], feedbacks: cur.feedbacks };
                }
            },
        },
    };
    const oFiber = { memoizedProps: { basicGameInfo: { questionSetId: "set1" } }, child: studyFiber, sibling: null, return: null };
    const hostEl = { nodeType: 1, isConnected: true };
    const hostFiber = { stateNode: hostEl, child: oFiber, sibling: null, return: null };
    hostEl.__reactFiber$test = hostFiber;
    oFiber.return = hostFiber;
    studyFiber.return = oFiber;
    const btnEl = { __reactFiber$test: { return: studyFiber } };

    let nowMs = 1000;
    let queryCalls = 0;
    let mediaPlays = 0;
    const tickDelays = [];
    const headNodes = [];
    const origPlay = function () { mediaPlays++; return "played"; };
    function MockMedia() {}
    MockMedia.prototype.play = origPlay;
    const flushTicks = () => {
        const pending = tickQueue.splice(0);
        for (const fn of pending) fn();
    };
    const studyContext = {
        guiWrapper: null,
        HTMLMediaElement: MockMedia,
        Date: { now: () => nowMs },
        document: {
            head: { appendChild: (el) => headNodes.push(el) },
            createElement: (tag) => ({
                tag,
                textContent: "",
                remove() {
                    const i = headNodes.indexOf(this);
                    if (i !== -1) headNodes.splice(i, 1);
                },
            }),
            querySelector: (sel) => {
                if (sel.includes("answerButton")) {
                    queryCalls++;
                    return btnEl;
                }
                return null;
            },
            querySelectorAll: () => [],
        },
        setTimeout: (fn, ms) => (tickDelays.push(ms), tickQueue.push(fn), tickQueue.length),
        clearTimeout: () => { tickQueue = []; },
        setInterval: (fn) => ((rateTick = fn), 1),
        clearInterval: () => (rateTick = null),
    };
    const CheatsStudy = vm.runInNewContext(
        `${source.slice(helperStart, helperEnd)}\n({${source.slice(start, end)}})`,
        studyContext
    );
    const cheat = CheatsStudy.solo[0];
    assert.equal(cheat.name, "Start Farming");
    assert.equal(cheat.showRate, true);
    cheat.rateEl = { textContent: "0.00q/s" };
    cheat.avgEl = { textContent: "Avg. 0.00 q/s" };

    // Verify setCheats places black/white rate and avg badges to the right of the button with fixed layout containment
    const setCheatsStart = source.indexOf("const toggleColors =");
    const setCheatsEnd = source.indexOf("        let i = document.createElement(\"iframe\");", setCheatsStart);
    assert.ok(setCheatsStart !== -1 && setCheatsEnd !== -1);
    const makeEl = (tag) => {
        const el = { tag, children: [], style: {}, dataset: {}, append(...kids) { this.children.push(...kids); } };
        return el;
    };
    const uiDoc = { createElement: makeEl };
    const uiCheats = { innerHTML: "", children: [], append(x) { this.children.push(x); }, appendChild(x) { this.children.push(x); } };
    const uiHeader = { firstChild: { innerText: "" } };
    const addPropsStart = source.indexOf("function addProps(element, obj)");
    const addPropsEnd = source.indexOf("let settings,", addPropsStart);
    const uiCtx = { document: uiDoc, cheats: uiCheats, headerText: uiHeader };
    const setCheatsFn = vm.runInNewContext(
        `${source.slice(addPropsStart, addPropsEnd)}\n${source.slice(setCheatsStart, setCheatsEnd)}\nsetCheats`,
        uiCtx
    );
    const uiItem = { name: "Start Farming", description: "desc", type: "toggle", showRate: true, enabled: false, run() {} };
    await setCheatsFn("Solo Grind", [uiItem]);
    assert.equal(uiItem.element.style.display, "contents");
    assert.equal(uiItem.element.children.length, 3);
    assert.equal(uiItem.element.children[0].className, "scriptButton");
    assert.equal(uiItem.element.children[1], uiItem.rateEl);
    assert.equal(uiItem.element.children[2], uiItem.avgEl);
    assert.equal(uiItem.rateEl.style.background, "black");
    assert.equal(uiItem.rateEl.style.color, "white");
    assert.equal(uiItem.rateEl.style.contain, "layout paint");
    assert.equal(uiItem.rateEl.textContent, "0.00q/s");
    assert.equal(uiItem.avgEl.style.background, "white");
    assert.equal(uiItem.avgEl.style.color, "black");
    assert.equal(uiItem.avgEl.style.contain, "layout paint");
    assert.equal(uiItem.avgEl.textContent, "Avg. 0.00 q/s");

    cheat.run();
    assert.equal(headNodes.length, 1);
    assert.ok(headNodes[0].textContent.includes("animation-duration: 0s"));
    assert.ok(headNodes[0].textContent.includes("#root"));
    assert.ok(headNodes[0].textContent.includes("[class*='questionWrapper'][class*='slideOut']"));
    assert.ok(headNodes[0].textContent.includes("[class*='questionWrapper']:has([class*='feedbackContainer'], [class*='goNext'])"));
    assert.ok(headNodes[0].textContent.includes("[class*='questionWrapper']:has(~ [class*='questionWrapper'])"));
    assert.ok(headNodes[0].textContent.includes("[class*='QuestionsWrapper_blocker'] > *"));
    // Study sfx muted while active, unrelated media still plays
    MockMedia.prototype.play.call({ src: "/sounds/correctSound.mp3" });
    assert.equal(mediaPlays, 0);
    assert.equal(MockMedia.prototype.play.call({ src: "/assets/shrine.m4a" }), "played");
    assert.equal(mediaPlays, 1);
    flushTicks();
    assert.deepEqual(sent, ["a"]);
    assert.equal(queryCalls, 1);

    // While in-flight, another tick must not double-submit
    flushTicks();
    assert.deepEqual(sent, ["a"]);

    // Server resolves with correctAnswers: ["c"] in feedbacks
    resolveSubmit();
    await new Promise((r) => setTimeout(r, 0));
    studyFiber.memoizedProps.feedbacks.push({ isCorrect: false, correctAnswers: ["c"], incorrectTime: 3 });

    // Wakes via cached host fiber (no additional querySelector calls) and calls sendAnswerNext once
    flushTicks();
    assert.equal(queryCalls, 1);
    assert.equal(nextCalls, 1);
    assert.equal(studyFiber.memoizedProps.currentIndex, 1);

    // Simulate B=-1 unmount frame: findStudy must short-circuit without calling querySelector
    oFiber.child = null;
    flushTicks();
    assert.equal(queryCalls, 1);
    oFiber.child = studyFiber;

    // Simulate mounted !q frame (currentIndex: -1): must retry immediately (0ms), never sleep 50ms
    tickDelays.length = 0;
    const prevIdx = studyFiber.memoizedProps.currentIndex;
    studyFiber.memoizedProps = { ...studyFiber.memoizedProps, currentIndex: -1 };
    flushTicks();
    assert.ok(!tickDelays.includes(50), `Expected no 50ms sleep on !q, got ${tickDelays}`);
    studyFiber.memoizedProps = { ...studyFiber.memoizedProps, currentIndex: prevIdx };

    // Answers q2, resolves with correctAnswers: ["4"], advances to q1Repeat
    flushTicks();
    assert.deepEqual(sent, ["a", "3"]);
    resolveSubmit();
    await new Promise((r) => setTimeout(r, 0));
    studyFiber.memoizedProps.feedbacks.push({ isCorrect: false, correctAnswers: ["4"], incorrectTime: 3 });
    flushTicks();
    assert.equal(nextCalls, 2);
    assert.equal(studyFiber.memoizedProps.currentIndex, 2);
    assert.equal(queryCalls, 1);

    // Before 0.25s rate timer fires, badges stay 0.00; at +250ms with 2 answered -> 8.00q/s, Avg. 8.00 q/s
    assert.equal(cheat.rateEl.textContent, "0.00q/s");
    assert.equal(cheat.avgEl.textContent, "Avg. 0.00 q/s");
    nowMs = 1250;
    rateTick();
    assert.equal(cheat.rateEl.textContent, "8.00q/s");
    assert.equal(cheat.avgEl.textContent, "Avg. 8.00 q/s");

    // On repeat of question #8 (even with shuffled answers), picks cached "c" on first try
    flushTicks();
    assert.deepEqual(sent, ["a", "3", "c"]);

    // After another 0.25s (500ms total) with 0 new answers -> instant 0.00q/s, cumulative Avg. 4.00 q/s
    nowMs = 1500;
    rateTick();
    assert.equal(cheat.rateEl.textContent, "0.00q/s");
    assert.equal(cheat.avgEl.textContent, "Avg. 4.00 q/s");

    cheat.run();
    assert.equal(cheat.enabled, false);
    assert.equal(cheat.rateEl.textContent, "0.00q/s");
    assert.equal(cheat.avgEl.textContent, "Avg. 0.00 q/s");
    assert.equal(headNodes.length, 0);
    assert.equal(MockMedia.prototype.play, origPlay);

    // --- 2. Classic class-component fallback path ---
    let classicQueue = [];
    let classicRateTick = null;
    const clicks = [];
    const buttons = [0, 1, 2, 3].map((i) => ({ click: () => clicks.push(i) }));
    const stateNode = { state: { question: null, stage: "question" }, props: { client: {} }, setState() {} };
    const classicRoot = { stateNode, child: null, sibling: null, return: null };
    const flushClassic = () => {
        const pending = classicQueue.splice(0);
        for (const fn of pending) fn();
    };
    const classicContext = {
        guiWrapper: null,
        document: {
            querySelector: (sel) => {
                if (sel.includes("answerButton")) return null;
                if (sel === "#app") return { __reactFiber$test: classicRoot, children: [] };
                // Even if a feedback element exists in DOM during stage="question", it must not block answering
                if (sel.includes("feedback")) return { firstChild: { click: () => clicks.push("next") } };
                return null;
            },
            querySelectorAll: () => buttons,
        },
        setTimeout: (fn) => (classicQueue.push(fn), classicQueue.length),
        clearTimeout: () => { classicQueue = []; },
        setInterval: (fn) => ((classicRateTick = fn), 1),
        clearInterval: () => (classicRateTick = null),
    };
    const CheatsClassic = vm.runInNewContext(
        `${source.slice(helperStart, helperEnd)}\n({${source.slice(start, end)}})`,
        { ...classicContext, getStateNode: () => stateNode }
    );
    const classicCheat = CheatsClassic.solo[0];
    classicCheat.run();

    stateNode.state.question = { qType: "mcq", answers: ["a", "b", "c", "d"], correctAnswers: ["c"] };
    flushClassic();
    assert.deepEqual(clicks, [2]);

    stateNode.state.stage = "feedback";
    flushClassic();
    assert.deepEqual(clicks, [2, "next"]);

    stateNode.state.stage = "question";
    stateNode.state.question = { qType: "mcq", answers: ["a", "b", "c", "d"], correctAnswers: ["a"] };
    flushClassic();
    assert.deepEqual(clicks, [2, "next", 0]);

    classicCheat.run();
    assert.equal(classicCheat.enabled, false);
    assert.equal(classicRateTick, null);

    console.log("solo-grind: ok");
})();


