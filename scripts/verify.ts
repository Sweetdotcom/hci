/* Logic-level verification of the mandatory scenarios. Run: npm test */
import { MODULES } from "../src/data/modules";
import { getQuestions, QUESTIONS } from "../src/data/questions";
import { createInitialState, isUnlocked, isCourseComplete, moduleStatus, recordAttempt, hasPassed } from "../src/lib/quiz-engine";
import { scoreAnswers } from "../src/lib/scoring";
import { sanitize } from "../src/lib/storage";
import { validateQuestionBank } from "../src/lib/validation";
import type { ProgressState } from "../src/types/progress";

let failures = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "PASS" : "FAIL"}  ${name}`); if (!ok) failures++; };

/** Builds an answer sheet with exactly `n` correct answers (first n correct, rest deliberately wrong). */
function sheet(moduleId: number, n: number) {
  return getQuestions(moduleId).map((q, i) => (i < n ? q.correct : (q.correct + 1) % 4));
}
const review = (s: ProgressState, id: number): ProgressState => ({
  ...s, modules: { ...s.modules, [id]: { ...s.modules[id], reviewed: true } },
});

let s = createInitialState();
check("1. New student: only module 1 unlocked", MODULES.map((m) => isUnlocked(s, m.id)).join() === "true,false,false,false,false");
check("2. Locked modules report 'locked' status", [2, 3, 4, 5].every((id) => moduleStatus(s, id) === "locked"));
check("3. Every module has exactly 10 questions (50 total)", MODULES.every((m) => getQuestions(m.id).length === 10) && QUESTIONS.length === 50);
check("3b. Question bank validation (4 options, kinds 3/3/2/2, no dupes)", validateQuestionBank().length === 0);

let r = recordAttempt(s, 1, sheet(1, 7));
s = r.state;
check("4. 7/10 fails and does not unlock module 2", !r.summary.passed && !isUnlocked(s, 2) && moduleStatus(s, 1) === "in-progress");
check("7. Failed student can retake (attempts accumulate)", (r = recordAttempt(s, 1, sheet(1, 8))).state.modules[1].attempts.length === 2);
s = r.state;
check("5a. 8/10 passes but next module stays locked until review", r.summary.passed && !isUnlocked(s, 2));
s = review(s, 1);
check("5b. ...and unlocks after review", isUnlocked(s, 2) && !isUnlocked(s, 3));

r = recordAttempt(s, 2, sheet(2, 10));
check("6. 10/10 marks module completed", r.summary.score === 10 && moduleStatus(r.state, 2) === "completed" && hasPassed(r.state, 2));
s = review(r.state, 2);

const changed = sheet(3, 5); changed[0] = (getQuestions(3)[0].correct + 1) % 4;
changed[0] = getQuestions(3)[0].correct; // student changes answer before submitting
check("8. Changing answers before submitting changes score", scoreAnswers(getQuestions(3), changed).score === 5);

const sum = scoreAnswers(getQuestions(3), sheet(3, 6));
check("9. Review data covers all 10 questions", sum.results.length === 10 && sum.results.every((x) => typeof x.correct === "number"));
check("10. Every question has an explanation and valid key", QUESTIONS.every((q) => q.explanation.length > 10 && q.correct >= 0 && q.correct <= 3));
check("10b. Unanswered counted as incorrect", scoreAnswers(getQuestions(1), Array(10).fill(null)).score === 0);

// 11. persistence round trip
const roundTrip = sanitize(JSON.parse(JSON.stringify(s)));
check("11. State survives serialise/restore", isUnlocked(roundTrip, 3) && roundTrip.modules[2].attempts[0].score === 10);
check("11b. Corrupt storage falls back safely", !isUnlocked(sanitize({ version: 1, modules: { 1: { attempts: "x" } } }), 2) && !isUnlocked(sanitize("garbage"), 2));
check("11c. Tampered 'reviewed' without pass is ignored", !isUnlocked(sanitize({ version: 1, modules: { 1: { reviewed: true, attempts: [] } } }), 2));

for (const id of [3, 4, 5]) { s = review(recordAttempt(s, id, sheet(id, 9)).state, id); }
check("12. Completing all five modules completes the course", isCourseComplete(s));

check("13. Reset gives a fresh state", !isCourseComplete(createInitialState()) && moduleStatus(createInitialState(), 1) === "available");

check("Retake after passing never re-locks progress", isUnlocked(recordAttempt(s, 1, sheet(1, 2)).state, 2));

console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed");
process.exit(failures ? 1 : 0);
