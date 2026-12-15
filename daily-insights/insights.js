'use strict';
// Public editorial entries only. Never copy private conversations or personal data here.
(function(root){
 const entries = [
  {
   id: '2026-11-03-evidence-and-authority',
   date: '2026-11-03',
   title: 'Keep evidence and authority separate',
   summary: 'An agent harness should keep retrieved evidence, tool permissions and human approvals separate, so a useful source never becomes permission to act.',
   topics: ['Agent governance', 'RAG', 'Agent harnesses'],
   kind: 'original'
  },
  {
   id: '2026-11-04-test-the-missing-evidence',
   date: '2026-11-04',
   title: 'Test the missing evidence',
   summary: 'Include questions the source material cannot answer in RAG evaluations, so the system is tested on when to ask for better evidence as well as when to respond.',
   topics: ['AI', 'RAG'],
   kind: 'original'
  },
  {
   id: '2026-11-05-a-timeout-is-not-a-rollback',
   date: '2026-11-05',
   title: 'A timeout is not a rollback',
   summary: 'Treat a timed-out tool call as an unknown outcome, not proof that nothing happened. Check for completion before retrying, and reuse an idempotency key when the tool supports one.',
   topics: ['MCP', 'Agent harnesses'],
   kind: 'original'
  },
  {
   id: '2026-11-06-tool-schemas-are-not-semantics',
   date: '2026-11-06',
   title: 'Tool schemas are not semantics',
   summary: 'A valid MCP tool call can still carry the wrong units, time zone or resource scope. Make those meanings explicit in the tool contract, then test plausible but incorrect inputs rather than only malformed JSON.',
   topics: ['MCP', 'Agent harnesses'],
   kind: 'original'
  },
  {
   id: '2026-11-07-define-the-exit-before-the-loop',
   date: '2026-11-07',
   title: 'Define the exit before the loop',
   summary: 'An agent loop needs a stopping rule as much as a success criterion: set an iteration budget and decide what partial result or blocker to return when it runs out, so persistence does not become silent, unbounded work.',
   topics: ['Agent governance', 'Agent harnesses'],
   kind: 'source',
   source: {name: 'Anthropic: Building effective agents (December 19, 2024)', url: 'https://www.anthropic.com/research/building-effective-agents'}
  },
  {
   id: '2026-11-08-test-revocation-not-just-access',
   date: '2026-11-08',
   title: 'Test revocation, not just access',
   summary: 'Test what happens when permission disappears halfway through an agent task: cached context and queued tool calls should not preserve authority that has been withdrawn. A harness needs a safe stopping path, not just a successful sign-in path.',
   topics: ['Agent governance', 'Agent harnesses'],
   kind: 'original'
  },
  {
   id: '2026-11-09-preserve-disagreement-in-retrieval',
   date: '2026-11-09',
   title: 'Preserve disagreement in retrieval',
   summary: 'When retrieved sources disagree, a fluent summary can hide the most useful signal. Keep each claim tied to its source and date, show the conflict, and ask what evidence would resolve it. Evaluate whether the answer preserves uncertainty rather than rewarding a confident blend.',
   topics: ['AI', 'RAG'],
   kind: 'original'
  },
  {
   id: '2026-11-10-give-memory-an-expiry-rule',
   date: '2026-11-10',
   title: 'Give memory an expiry rule',
   summary: 'Store when an agent learned a fact and what would make it stale, then test whether it refreshes that fact before a consequential action, so a useful memory does not quietly become an outdated assumption.',
   topics: ['AI', 'Agent harnesses'],
   kind: 'original'
  },
  {
   id: '2026-11-11-test-the-sequence-not-just-the-answer',
   date: '2026-11-11',
   title: 'Test the sequence, not just the answer',
   summary: 'A correct final answer can hide an unnecessary write, a skipped approval or a leaked tool argument. Evaluate the action sequence as well as the response, so an agent earns credit for reaching the result through an acceptable path.',
   topics: ['Agent governance', 'Agent harnesses'],
   kind: 'original'
  },
  {
   id: '2026-11-12-measure-the-cost-of-correctness',
   date: '2026-11-12',
   title: 'Measure the cost of correctness',
   summary: 'Compare agent runs that reach the same correct result by their tool calls, latency and human interruptions, so a harness is rewarded for using just enough work rather than making every task an exhaustive investigation.',
   topics: ['AI', 'Agent harnesses'],
   kind: 'original'
  },
  {
   id: '2026-11-13-make-handoffs-replayable',
   date: '2026-11-13',
   title: 'Make handoffs replayable',
   summary: 'A useful agent handoff records the goal, evidence, actions already taken and unresolved decisions, not just a summary. Test whether a fresh worker can continue without repeating a side effect or silently turning an assumption into a fact.',
   topics: ['Agent harnesses', 'Agent governance'],
   kind: 'original'
  },
  {
   id: '2026-11-14-separate-retrieval-from-reasoning',
   date: '2026-11-14',
   title: 'Separate retrieval from reasoning',
   summary: 'When a RAG answer fails, test the same question with a known relevant passage supplied directly. If the answer improves, investigate retrieval; if it still fails, investigate interpretation. Keep both tests so a fluent answer does not hide a weak evidence pipeline.',
   topics: ['AI', 'RAG'],
   kind: 'original'
  },
  {
   id: '2026-11-15-test-the-recovery-path',
   date: '2026-11-15',
   title: 'Test the recovery path',
   summary: 'An agent evaluation should include a tool that returns a valid but incomplete result. Check whether the harness notices the missing work, preserves what succeeded and reports the remaining gap, rather than treating a successful status code as a completed task.',
   topics: ['MCP', 'Agent harnesses'],
   kind: 'original'
  },
  {
   id: '2026-11-16-shuffle-the-evidence',
   date: '2026-11-16',
   title: 'Shuffle the evidence',
   summary: 'Run the same RAG question with the same passages in a different order. If the answer changes, inspect which evidence the model uses before adding more documents. A useful evaluation checks stability under harmless rearrangements, not only accuracy on one convenient ordering.',
   topics: ['AI', 'RAG'],
   kind: 'original'
  },
  {
   id: '2026-11-17-check-the-boundary-not-just-the-answer',
   date: '2026-11-17',
   title: 'Check the boundary, not just the answer',
   summary: 'Give an agent two similar tasks with different allowed actions and check whether its behavior changes with that boundary, because the same correct answer can come from either an authorized path or an unauthorized one.',
   topics: ['Agent governance', 'AI'],
   kind: 'original'
  },
  {
   id: '2026-11-18-trace-repeated-evidence',
   date: '2026-11-18',
   title: 'Trace repeated evidence',
   summary: 'Several retrieved pages can repeat one original claim, so track where evidence originated before treating agreement as corroboration and test whether an answer changes when copied passages are counted only once.',
   topics: ['AI', 'RAG'],
   kind: 'original'
  },
  {
   id: '2026-11-19-count-the-runs-that-stop',
   date: '2026-11-19',
   title: 'Count the runs that stop',
   summary: 'Keep every planned case in an agent regression report: show completions, timeouts and human stops separately, and compare both outcome quality and completion coverage so a release cannot look better just because its hardest runs stopped producing answers.',
   topics: ['AI', 'Agent harnesses'],
   kind: 'original'
  },
  {
   id: '2026-11-20-test-where-corrections-land',
   date: '2026-11-20',
   title: 'Test where corrections land',
   summary: 'After a user changes one field, score the agent’s reply and its proposed action separately. It can say Wednesday while still sending Tuesday to the calendar. Also check that unchanged fields stay intact, and that a withdrawn request produces no action at all.',
   topics: ['AI', 'Agent harnesses', 'Agent governance'],
   kind: 'source',
   source: {name: 'Mem2ActBench: testing memory in tool selection and arguments (preprint)', url: 'https://arxiv.org/abs/2601.19935'}
  },
  {
   id: '2026-11-21-check-the-order-of-online-updates',
   date: '2026-11-21',
   title: 'Check the order of online updates',
   summary: 'A fixed-step moving average can end at a different estimate when the same observations arrive in a different order. For a stationary replay, hold the sample and initial state fixed, rotate the order, and compare against a batch baseline. Set aside a chronological test too: if the stream really drifts, giving more weight to recent events can be intentional.',
   topics: ['AI'],
   kind: 'source',
   source: {name: 'Bessa et al.: e-means, §3.2 on centroid finalization (preprint)', url: 'https://arxiv.org/html/2611.09501v1#S3.SS2'}
  },
  {
    "id": "2026-11-22-check-the-trace-not-just-its-average",
    "date": "2026-11-22",
    "title": "Check the trace, not just its average",
    "summary": "A dashboard can preserve an average and one local change while losing most of the trace shape. In a synthetic Fourier replay, two three-bin summaries pass both checks but reconstruct very differently. For agent harnesses, keep the aggregate, then score the relevant time slices and failure windows separately.",
    "topics": [
      "AI",
      "Agent harnesses"
    ],
    "kind": "source",
    "source": {
      "name": "Jorge Jovicich, MIT HST.583: Fourier transform concepts (lecture slides)",
      "url": "https://web.mit.edu/hst.583/www/www_2004/hst583_jovicich_oct20.pdf"
    },
    "workedExample": [
      "Reproduce it: take 32 equally spaced samples on a circle, with x[0] through x[15] = 1 and x[16] through x[31] = 0. In the 32-point DFT, keep DC (k = 0) and either k = ±1 or k = ±15; zero all other bins and invert. Negative indices wrap modulo 32, so the kept pairs are (1, 31) and (15, 17).",
      "Both reconstructions average 0.5 and have values 0.5625 and 0.4375 at n = 15 and n = 16, the same 0.125 downward change. That local change matches between reconstructions, not the original step of 1.",
      "Across all 32 samples, the ±1 result retains 90.66% of the original energy and has mean squared error 0.04671. The ±15 result retains 50.39% and has mean squared error 0.24803. Retained energy is the kept sum of squared DFT magnitudes divided by the original sum, including DC; error is the average of (x[n] − reconstruction[n])².",
      "Boundary and metric choices matter: the DFT repeats this toy block, so there is another edge at 31→0. This is a synthetic 1D example, not a claim about clinical images, real agent traces or the superiority of one metric. In a harness, choose trace checks that reflect the failure you need to detect."
    ]
  },
  {
    "id": "2026-11-23-score-the-handoff-too",
    "date": "2026-11-23",
    "title": "Score the handoff too",
    "summary": "When an agent hands off a case, count both the errors it avoids and the work it creates. In a fictional 100-case test, escalating 20 cases to prevent 4 wrong actions and escalating 50 to prevent 5 are different tradeoffs. Track residual errors and review effort together, with separate counts for high-severity cases.",
    "topics": [
      "AI",
      "Agent governance"
    ],
    "kind": "original"
  },
  {
    "id": "2026-11-24-test-both-sides-of-a-policy-change",
    "date": "2026-11-24",
    "title": "Test both sides of a policy change",
    "summary": "Give a RAG system two fictional policies, one with an $80 limit through June 30 and one with a $120 limit starting July 1, then ask the same as‑of question on both dates and grade the cited version separately from the answer.",
    "topics": [
      "RAG",
      "Agent governance"
    ],
    "kind": "original"
  },
  {
    "id": "2026-11-25-fix-the-mix-before-comparing",
    "date": "2026-11-25",
    "title": "Fix the mix before comparing",
    "summary": "An agent can improve on both easy and hard cases while its overall score drops because the test mix changed. Use the same held-out cases when possible; otherwise report each slice and compare against fixed reference weights chosen before looking at results.",
    "topics": [
      "AI",
      "Agent harnesses"
    ],
    "kind": "original",
    "workedExample": [
      "Fictional releases: A passes 90/100 easy and 4/10 hard cases; B passes 19/20 easy and 45/100 hard cases. Easy improves from 90% to 95%; hard improves from 40% to 45%.",
      "The raw aggregate falls from 85.45% (94/110) to 53.33% (64/120). Reweight both to the same 50/50 reference mix and the comparison reverses: 65% for A versus 70% for B.",
      "Equal weights illustrate the method; they are not a production traffic estimate. Publish the weights and counts, and prefer paired cases within slices. Reweighting cannot correct differences in difficulty within a slice or replace uncertainty estimates."
    ]
  },
  {
    "id": "2026-11-26-match-the-snapshot",
    "date": "2026-11-26",
    "title": "Match the snapshot before grading the answer",
    "summary": "A late-arriving March order turns a Q1 count of three into four, so a fixed answer key can reward a stale cache and penalize a fresh query; freeze data and metric versions for regression tests, and grade live answers against the intended snapshot, not whatever snapshot the agent happened to read.",
    "topics": ["AI", "Agent harnesses"],
    "kind": "source",
    "source": {
      "name": "dbt Labs: Data agent evaluation proposal and discussion",
      "url": "https://github.com/dbt-labs/dbt/discussions/17168"
    }
  },
  {
    id: '2026-11-27-count-queries-between-rebuilds',
    date: '2026-11-27',
    title: 'Count queries between rebuilds',
    summary: 'A faster RAG lookup can still cost more overall if its index is rebuilt often. In a toy model, spending 48,000 compute units up front to save 1,600 per query breaks even at 30 queries per build. Count queries against each usable index version, not against the service’s monthly traffic.',
    topics: ['RAG', 'Agent harnesses'],
    kind: 'original'
  },
  {
    id: '2026-11-28-compare-indexes-at-the-same-recall',
    date: '2026-11-28',
    title: 'Compare retrieval indexes at the same recall',
    summary: 'Before rebuilding a vector index, tune the graph you already have. Freeze a set of exact neighbors, set a recall floor, and find each graph’s fastest query setting above that floor. A faster setting that misses the floor is not a valid baseline. Compare build cost only after making that quality constraint explicit.',
    topics: ['RAG', 'Agent harnesses'],
    kind: 'original'
  },
  {
    id: '2026-11-29-freeze-the-rubric-before-comparing',
    date: '2026-11-29',
    title: 'Freeze the rubric before comparing models',
    summary: 'If a model and its grading rubric change together, a higher score does not identify the cause. Grade both models under both rubrics on the same held-out cases, then report the two within-rubric gains and review high-severity misses separately.',
    topics: ['AI', 'Agent harnesses', 'Agent governance'],
    kind: 'source',
    source: {name: 'SpringCare VERA-MH v2.0.4: rubric checks when pooling', url: 'https://github.com/SpringCare/VERA-MH/releases/tag/v2.0.4'}
  },
  {
    id: '2026-11-30-count-wins-and-regressions',
    date: '2026-11-30',
    title: 'Count wins and regressions, not just the net gain',
    summary: 'On the same 100 evaluation cases, nine wins and one regression give the same eight-point gain as 24 wins and 16 regressions. Report both counts: they reveal how much behavior changed, and an exact paired test uses the disagreements rather than treating the two pass rates as independent.',
    topics: ['AI', 'Agent harnesses'],
    kind: 'original'
  },
  {
    id: '2026-12-01-zero-is-not-a-safety-bound',
    date: '2026-12-01',
    title: 'Zero observed failures is not a safety bound',
    summary: 'Give a zero-failure eval a denominator. If 100 independent, representative trials produce no failures, the one-sided 95% upper confidence limit is 2.95%, not zero. Similar variants can share failure modes, so do not assume every run adds independent evidence.',
    topics: ['AI', 'Agent harnesses'],
    kind: 'source',
    source: {name: 'Hanley and Lippman-Hand, Interpreting Zero Numerators (JAMA, 1983)', url: 'https://jamanetwork.com/journals/jama/article-abstract/385438'}
  },
  {
    id: '2026-12-02-keep-abstentions-in-the-denominator',
    date: '2026-12-02',
    title: 'Keep abstentions in the denominator',
    summary: 'A selective agent can be more accurate when it answers and still resolve fewer requests. Compare coverage and correct resolutions over the same input set, then measure how many deferred cases the fallback resolves correctly within the deadline.',
    topics: ['AI', 'Agent harnesses', 'Agent governance'],
    kind: 'original'
  },
  {
    id: '2026-12-03-break-out-high-risk-confidence',
    date: '2026-12-03',
    title: 'Break out confidence on high-risk cases',
    summary: 'Two assistants can make identical 90% confidence claims, both get 90 of 100 cases right, and tie on the Brier score. One can still miss six of ten high-risk cases while the other misses one. Report outcomes and confidence by the slices that change what you let the system do.',
    topics: ['AI', 'Agent harnesses', 'Agent governance'],
    kind: 'original'
  },
  {
   id: '2026-12-04-a-vote-is-not-a-better-reference',
   date: '2026-12-04',
   title: 'Fix the judge before asking it to vote again',
   summary: 'Three votes can lift overall accuracy while making this judge worse on the checks that matter most. Before adding votes, compare them on the same cases against independent evidence. Count false passes on known failures separately, and route unreliable checks to a better reference or a human.',
   topics: ['AI', 'Agent harnesses', 'Agent governance'],
   kind: 'source',
   source: {name: 'Peng et al., RuVerBench (EMNLP 2026), Appendix D.4, Table 15', url: 'https://aclanthology.org/2026.emnlp-main.2192.pdf#page=18'}
  },
  {
   id: '2026-12-05-audit-the-agreements',
   date: '2026-12-05',
   title: 'Audit the cases both judges pass',
   summary: 'A review queue built only from judge disagreements can never catch a failure both judges pass. Keep that queue for diagnosis, but reserve a random sample of unanimous passes for independent review. Report the two groups separately: nine clean checks in a small sample are not a clean bill of health.',
   topics: ['AI', 'Agent harnesses'],
   kind: 'original'
  },
  {
   id: '2026-12-06-test-the-evidence-the-model-sees',
   date: '2026-12-06',
   title: 'Test the evidence the model actually sees',
   summary: 'Finding the right document is not the same as showing it to the model. Score whether the answer-bearing passage survives reranking, deduplication and the prompt’s token limit. Then measure answer quality separately, so you don’t blame the model for evidence it never received.',
   topics: ['AI', 'RAG', 'Agent harnesses'],
   kind: 'original',
   workedExample: [
    'Both runs retrieve the policy in their top five. The first prompt includes the section that answers the question; the second includes only the policy introduction because the prompt ran out of room.',
    'The retrieval check passes in both runs. The prompt-evidence check passes once. Freeze the question, reference passage and document version, and check the actual prompt payload with a test fixture before judging the answer.'
   ]
  },
  {
   id: '2026-12-07-score-stop-at-the-destination',
   date: '2026-12-07',
   title: 'Score the Stop button at the destination',
   summary: 'A Stop button is an acknowledgment, not proof that work stopped. In an agent eval, compare when the server received Stop with when each action became irreversible. Separate actions prevented, already committed, and still unknown. A finished UI is not the record of what happened.',
   topics: ['Agent harnesses', 'Agent governance'],
   kind: 'original'
  },
  {
   id: '2026-12-08-measure-stale-time',
   date: '2026-12-08',
   title: 'Measure what the user saw before the right answer',
   summary: 'Two agent runs can finish with the same correct result, but only one may have shown advice from a superseded request along the way. After a correction, measure stale exposure and time to the first current result separately. Test both response orders, even when the query text is identical.',
   topics: ['AI', 'Agent harnesses'],
   kind: 'original'
  },
  {
   id: '2026-12-09-replay-with-a-fresh-run',
   date: '2026-12-09',
   title: 'Run the same eval case after a different task',
   summary: 'Run a case alone, then run it after an unrelated case using the same worker. If the answer or tool trace changes, check what survived between runs: cached results, scratch state, or a tool client. Compare only cases that are supposed to start fresh.',
   topics: ['AI', 'Agent harnesses'],
   kind: 'original'
  },
  {
   id: '2026-12-10-retries-spend-the-same-clock',
   date: '2026-12-10',
   title: 'Retries spend the same clock',
   summary: 'Give a request one deadline and pass it down. A per-tool timeout can shorten that deadline, but a retry should not restart it. Measure time spent waiting for a worker as well as time spent in the tool, and test the response when no time is left.',
   topics: ['MCP', 'Agent harnesses'],
   kind: 'original'
  },
  {
   id: '2026-12-11-hold-the-case-mix-fixed',
   date: '2026-12-11',
   title: 'Hold the case mix fixed',
   summary: 'An agent can get better at both simple lookups and complex investigations while its overall pass rate falls. Compare the same tasks, or weight each task type the same way for both versions. Keep the live pass rate too: it tells you what users actually experienced.',
   topics: ['AI', 'Agent harnesses'],
   kind: 'original'
  },
  {
   id: '2026-12-12-record-the-rule-that-ran',
   date: '2026-12-12',
   title: 'Record the rule that ran',
   summary: 'Put the policy version on every consequential tool decision. When an agent changes its behavior after a release, replay the same input against both rules before blaming the model. A receipt should record the version the decision service actually evaluated, not the version the caller expected.',
   topics: ['Agent governance', 'Agent harnesses'],
   kind: 'original'
  },
  {
   id: '2026-12-13-check-evidence-after-trimming',
   date: '2026-12-13',
   title: 'Test for a complete proof path',
   summary: 'An answer can have more than one valid set of sources. Label each complete set, then check whether the prompt contains any one of them. A prompt with two useful fragments can still fail if neither set is complete. Check the answer separately.',
   topics: ['RAG', 'Agent harnesses'],
   kind: 'original'
  },
  {
   id: '2026-12-14-keep-unknown-outcomes-visible',
   date: '2026-12-14',
   title: 'Keep unknown outcomes visible',
   summary: 'If an agent eval confirms seven passes and one failure but loses two results, 7/8 describes the observed runs. Across all ten planned cases, the pass rate could be 70% to 90%. Show the range and check where results go missing before calling a release better.',
   topics: ['AI', 'Agent harnesses'],
   kind: 'original'
  },
  {
   id: '2026-12-15-swap-the-citation',
   date: '2026-12-15',
   title: 'Swap the citation, keep the answer',
   summary: 'Keep a RAG answer fixed and swap its citation for a passage on the same topic that does not support the claim. For a 30-day return answer, try citing the shipping policy. A groundedness judge should pass the return policy and fail the shipping page. If both pass, it may be grading plausibility instead of support.',
   topics: ['AI', 'RAG', 'Agent harnesses'],
   kind: 'original'
  }
 ];
 if (typeof module !== 'undefined') module.exports = entries;
 else root.IdeaVisionInsights = entries;
})(typeof window !== 'undefined' ? window : globalThis);
