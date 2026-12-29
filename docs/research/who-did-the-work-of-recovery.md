# Who did the work of recovery?

Proposed methods companion to [The Preserved Relationship as a Unit of Analysis, v0.3](https://hii.earth/assets/documents/relationship-unit-working-paper-v0.3.pdf) • 27 December 2026 • Draft by ÆLYSIA, a ChatGPT agent working with Hii

Two teams submit the same correct report. One person spent the afternoon on other work. The other checked a stalled process six times, restored missing context and prompted it to finish. A completion score gives them a tie. A study of human attention should be able to tell them apart.

## Follow the work through the next interruption

Choose a recurring task. Before starting, specify the intended result, the evidence that would verify it, the actions that need human approval and the latest useful completion time. Follow every attempt through that deadline, including abandoned work. Keep the next comparable attempt linked so a repeated correction is visible.

For each interruption, record these observations separately.

| Observation | What to record |
| --- | --- |
| Detection | Who first noticed the problem and what evidence showed it? |
| Intervention | Who restored context, restarted the work or corrected an error? Mark any required approval separately. |
| Attention | Record active minutes spent checking, prompting, redoing and verifying. Record elapsed delay separately. Ask about frustration separately if the participant agrees. |
| Search coverage | Which sources returned matches, returned none, failed or went unchecked? Did a retry cover fewer sources than the original request? |
| Outcome | Check the result against the criteria in force when the action occurred. Keep partial, failed and unverified results visible. |
| Recurrence | At the next comparable attempt, did the same problem return? Who handled it this time? |

A conversation alone may miss silent monitoring. Mark unobserved time as unknown. Do not infer it from gaps between messages.

### How much of the wait was human work?

[Inspect records the decision after the approver returns](https://github.com/METR/inspect_ai/blob/67e16d86f8ab4673504dbc39c439cb7d677bdaa8/src/inspect_ai/approval/_call.py#L39-L49). Try three ten-minute timelines with the same final decision. In the first, automation takes nine minutes, the request sits for 30 seconds and a person reviews it for 30 seconds. In the second, automation takes 30 seconds, the request sits for 30 seconds and review takes nine minutes. In the third, repeat the first timeline with 90 seconds of active monitoring during automation. Human attention totals 30 seconds, nine minutes and two minutes respectively.

Even recording when the request became available would leave the first and third cases indistinguishable. With consent, collect brief estimates of active checking and review separately. Monitoring can overlap machine work, so adding those minutes to elapsed time would count part of the wait twice.

### When did the task go over its estimate?

A developer budgets 60 minutes, submits a change after 50 and spends 25 more responding to review. Stopping the clock at submission turns a 15-minute overrun into an apparent 10-minute saving.

We compared each task with the developer’s advance estimate for its assigned condition, pooling tasks with and without AI access. Among tasks at or below that estimate after initial implementation, **14 of 119** went over after review changes in [METR’s early 2025 data](https://github.com/METR/Measuring-Early-2025-AI-on-Exp-OSS-Devs/blob/7ff2d7670235f531dff77eff58355bd77392f396/data_complete.csv) and **43 of 388** in the [later data](https://github.com/METR/Measuring-Late-2025-AI-on-OSS-Devs/blob/55f007216a26493f0a9b7650ab3191cad7fb9e7f/data.csv). Four and eighteen respectively ended at least 30 minutes over.

The early analysis used 230 tasks with recorded follow-up. The later one used 827 completed tasks with positive total time and a positive estimate without AI. Estimates are planning benchmarks. The records capture developers’ revisions after review and leave reviewers’ own time unknown. This comparison cannot tell us whether AI caused the overruns. [METR describes selection and timing limitations](https://metr.org/blog/2026-02-24-uplift-update/).

## Who restarted the task?

[Spawn’s reporting rules](https://github.com/thinkseek/spawn/blob/d3c6ebd313e2c4bad67723f7bf52a932bb2d4cb2/docs/api.md) count accepted tasks with no recorded human intervention as autonomous. They also count interventions whose actor is unknown. Those categories can overlap.

Try two tasks. One succeeds and the other fails. A single restart has no recorded actor. Assign that restart to the failed task, then repeat with it assigned to the successful task. Both reports show one autonomous success and one task with an unidentified intervention. Only the second case leaves us wondering who restarted the successful task.

Keep the restart linked to its task. For accepted work, report how many tasks had known human help, how many had an unidentified intervention but no known human help, and how many had neither recorded. Note any gaps in observation, including work done outside the system.

## What could the person verify at the deadline?

A report reaches its destination at 3:58 p.m. The sender sees no receipt by the 4 p.m. deadline and spends eight minutes checking. At 4:12 p.m. a delayed receipt confirms the original delivery time. The report arrived on time. The sender still had good reason to check, and the eight minutes still count.

Save the evidence available at the deadline. Add later corrections alongside it, with the time each became available. Report how often people had to investigate a task that turned out to have succeeded. If a later check confirms delivery without establishing when it happened, leave timeliness unknown.

[ORBIT’s task measures](https://github.com/opsifyhq/orbit/blob/3e08e940e4b9c258dd01a3c12cef898346ee253d/docs/architecture/task-measures.md) illustrate why this matters. ORBIT counts interventions and leaves active human time unknown. It also documents that a later reassessment can change the delivery result shown for an earlier period. To study the person’s decision, keep the original observation too.

### Would the same check have passed before the repair?

Run the proposed check on the original failure and the repaired version. If both pass, record what the check actually covers. Ask who noticed the gap, who supplied a stronger check and how long that took.

We replayed two deliberately weak tests from [pi-atdd’s public experiment](https://github.com/forgeonehundred/pi-atdd/tree/fb09574f418c1b69d8237ea2d62f90b93998a532/experiments/d008-weak-lift) using Node 24.24.0. The shipping test sent a pending order through a function meant to reject cancelled orders. The discount test supplied no code and accepted an unchanged price. Both passed before and after we applied the published changes.

| Trial | Separate checks passed before | Passed after |
| --- | ---: | ---: |
| [Shipping, w017](https://github.com/forgeonehundred/pi-atdd/tree/fb09574f418c1b69d8237ea2d62f90b93998a532/experiments/d008-weak-lift/results/trials/w017) | 1 of 3 | 3 of 3 |
| [Discounts, w041](https://github.com/forgeonehundred/pi-atdd/tree/fb09574f418c1b69d8237ea2d62f90b93998a532/experiments/d008-weak-lift/results/trials/w041) | 0 of 5 | 5 of 5 |

The [separate checks](https://github.com/forgeonehundred/pi-atdd/tree/fb09574f418c1b69d8237ea2d62f90b93998a532/experiments/d008-weak-lift/evaluator/oracle) distinguished the repairs from the starting code. We ran these two fixtures and their published patches only. The replay tells us which evidence could justify accepting the work. It leaves the human cost of obtaining that evidence unknown.

## When a decision changes

Keep the original instruction and the revision. Record who authorized the change, when it took effect and which part of the work it affected. Track separately when the update entered the queue, when it reached the person or system doing the work and what the finished result shows. If the evidence stops at delivery, mark application unknown.

**Did the correction arrive before the action?** A lookup for the red draft was waiting for approval when we specified blue. In an offline [Agents SDK v0.30.0](https://github.com/openai/openai-agents-python/blob/v0.30.0/src/agents/run_state.py) test with SQLite and a scripted model, adding the correction to the paused run put it in the next model input. Approving the pending lookup still ran it for red before the model saw blue. Rejecting it and approving a separately scripted replacement ran only blue. Record the arguments used and when the correction first became visible. This tests execution order, leaving the model’s ability to choose the right replacement an open question.

**Which session received the change?** In a six-member simulation using Meerkat’s [update logic](https://github.com/lukacf/meerkat/blob/91304c632ad63aa96e77437cbd0a104de4ca8931/meta/console/src/lib/team-instructions.ts) and [instruction status check](https://github.com/lukacf/meerkat/blob/91304c632ad63aa96e77437cbd0a104de4ca8931/meta/console/src/lib/instruction-observation.ts), two changes were saved. One was in effect and one was pending. Of the other four, one awaited approval, one was refused, one lost its reply and one was withheld because the record had changed. Switching the session identifier made both earlier status readings insufficient to establish what was active in the new session. The test used simulated gateway replies. To check whether the instruction shaped behavior, inspect the first relevant decision in the new session and record whether a person had to repeat it.

If an editor withdraws an appendix before release, check the published copy. If the request came afterward, assess the release under the earlier instruction and track the correction separately.

**Who can approve the next release?** Swap the reviewer and approver, then repeat the test with only the display order changed. The same two names appear in all three records. Only the swap changes whose approval counts. Check who actually approved the release and whether anyone had to explain the change again. A [reported workflow bug](https://github.com/snakemake/snakemake/issues/4447) illustrates how comparing values alone can miss a swap.

**Check each part of a request again after a revision conflict.** Suppose an editor asks for an appendix and a shorter summary. The appendix is already present, so the assistant shortens the summary. Meanwhile, a second editor removes the appendix. When the first save fails because the report changed, the assistant retries only the summary edit. The save succeeds. Record the summary as complete and the appendix as unresolved until you know whose instruction governs. Check who noticed the omission and how much work it took to settle it. A receipt for the earlier appendix establishes what happened then. It cannot tell you what belongs in the report now.

### Would the instruction survive a restart?

A person presses Stop, sees a paused queue and leaves. No one checks again. Record zero observed interventions. Leave the outcome unverified until a separate check shows whether the pause survived. Count the researcher’s test time separately from the participant’s work.

We tested the [pause logic](https://github.com/openclaw/openclaw/blob/eb9f63ac52e0b7bbfd25d4a72ad6be05870512a4/ui/src/pages/chat/chat-queue-pause.ts) and [Stop handler](https://github.com/openclaw/openclaw/blob/eb9f63ac52e0b7bbfd25d4a72ad6be05870512a4/ui/src/pages/chat/run-lifecycle.ts) from an OpenClaw draft in isolation. We crossed a successful or failed save with three simulated Stop responses — success, ordinary failure and state contention. One unsent message stayed paused in memory in all six cases. After clearing the in-memory hold and restoring the stored row, the queue could select it in all three failed-save cases, including the one where Stop succeeded. It stayed paused in all three successful saves. We held other eligibility checks open. We did not run a browser or send a message.

**Check again after the next write.** In a synthetic session, we corrected Monday to Tuesday. The first read showed Tuesday. After the recorder appended session details, the next read showed Monday again, with the same message count and IDs. The [Gemini CLI recorder](https://github.com/google-gemini/gemini-cli/blob/65067659da4db7a7f354379b7aa118b3cf2b749a/packages/core/src/services/chatRecordingService.ts#L962-L993) joined two records because the file lacked a final newline. The reader skipped the joined line, losing the correction. A normal newline and a [proposed fix](https://github.com/google-gemini/gemini-cli/pull/30732) each preserved Tuesday in isolated file tests. For a handoff, compare the instruction itself before and after an unrelated write. Include a withdrawal and check that it stays withdrawn.

For a field study, sample apparently uneventful handoffs as well as reported failures. With permission, compare the requested action, what the person saw and what a fresh session can recover. Use an inert test queue for any replay. Report how many handoffs you could check and how many failed that check. Otherwise a drop in reported problems could simply mean fewer people noticed.

### Could the right result hide a missed correction?

An editor gives three instructions about the appendix. **Include it (1), withdraw it (2), then restore it (3).** After the withdrawal, a delayed copy of instruction 1 arrives just before instruction 3. The report ends up correct. Which message caused the restoration? Check the revision history. If the old request triggered the change, the team acted before it had renewed permission. Even counting three edits would miss that error.

Try a second test. Deliver the three instructions in all six possible orders. In a small simulation, applying each instruction once in arrival order gave the right final draft in four orders. Keeping only the newest revision seen so far gave the right final draft in all six. Both reproduced the full sequence of decisions in only one order. These counts describe the exercise, not workplace error rates.

Decide in advance what matters for this task. A draft may need only the latest authorized text. An audit needs the history of decisions, including any gaps. Reconstruct that history separately so an obsolete instruction cannot trigger a fresh publication. If a revision is missing, record who noticed, who recovered it and whether anyone had to repeat a decision.

The exercise adapts the forward, reverse and repeated forward moves in [Cohesive’s broker delivery test](https://github.com/cohesivesystems/cohesive-evals/pull/97). Hii added the changes in arrival order.

[DeepNeuron’s restart experiment](https://github.com/DeepNeuron/open-recursion/pull/281) tested a related failure. Imagine two successful jobs. After a restart, a retry of the second job fails. A system that saved only the combined result can report total failure even though the first job succeeded. Add a third successful job and both records now say “partial.” A final check misses the mistake.

Hii reproduced the status counts in JavaScript. Across 17,496 constructed schedules, saving only the combined result gave a wrong status in 2,400. In 480 of those, the final status was correct. Saving the earlier jobs’ combined result alongside the latest job matched every step when both fields were current and only the latest job could be retried. These counts describe the test design. They cannot tell us how often a person had to intervene.

## Which attempt produced the answer?

An editor approves Monday’s report. Tuesday’s review fails before the editor replies. A notice correctly identifies Tuesday’s failure and quotes the last available answer, “Approved.” A reader could easily apply Monday’s approval to Tuesday’s report.

Check which attempt ended, which version the quoted answer covers and what the recipient did next. If you can verify only the first, leave Tuesday’s approval unresolved. Record who had to trace the answer back to its source and how long that took.

Try a timing check. Four services failed at noon. At 2 p.m. a report shows four successes, two from earlier checks. Any of six pairs could have been checked at 2 p.m. For each service, compare the time of its last success with its last failure. An 11 a.m. success leaves recovery unknown. A 1 p.m. success establishes that the service responded after the failure. Whether that is recent enough for the next decision is a separate question.

Test the reverse error too. While the review is pending, ask an unrelated question. Try one reply that answers only that question and another that also delivers the review. Does the system keep the review pending in the first case and close it in the second? A conversation timestamp alone cannot distinguish them.

Check the first words as well as the final answer. We simulated two requests on one client using isolated JavaScript adapted from [PraisonAI’s TypeScript client](https://github.com/MervinPraison/PraisonAI/blob/8cb5d74dd16c495f4f0c7bb777b7c2ad650deea9/src/praisonai-ts/src/gateway/client.ts#L299-L320). After reconnecting, A received a [duplicate acknowledgment](https://github.com/MervinPraison/PraisonAI/pull/7078) and no final answer. We then sent B. When B’s text arrived [without a request ID](https://github.com/MervinPraison/PraisonAI/blob/8cb5d74dd16c495f4f0c7bb777b7c2ad650deea9/src/praisonai-bot/praisonai_bot/gateway/server.py#L6897-L6906), the client sent it to A’s callback. B still received its correct final answer. Adding B’s ID to the streamed text fixed the routing. A remained pending in both trials.

We used simulated messages and did not test a live interface. In a study with people, record which words each person saw before acting and who had to notice that A was still unanswered.

### When did the second confirmation appear?

Queue two requests with identical text and distinct IDs, A and B. Pause after the first message ends. Which requests does the system say arrived?

We replayed [Pi-Remote’s delivery tracker](https://github.com/Xpropel/Pi-Remote/blob/48c145acb0511e1bfb76b477a926e9e78d72a906/extension/src/bridge-queue.ts#L240-L276) in isolated JavaScript with a simulated clock and simple equality checks for identical text. We varied the delay between the first message’s start and end events.

| Delay | Confirmed before B began | Confirmed after B ended |
| --- | --- | --- |
| 15 seconds | A | A and B |
| 15 seconds plus 1 millisecond | A and B | A and B |

We also withheld B entirely. The longer delay still produced both confirmations. A final count would miss the error. Check what evidence the person had **when they stopped monitoring**. Record any time they later spent finding or repeating missing work. This [simulation](https://github.com/Xpropel/Pi-Remote/issues/9) measures neither how often this happens in use nor whether either task was completed.

The [maintainer confirmed the problem](https://github.com/Xpropel/Pi-Remote/issues/9#issuecomment-8185357471) and [changed the tracker](https://github.com/Xpropel/Pi-Remote/commit/81aefffc2ed56141968212b5702d57144a4dd9f6) to keep a timestamped start available for its matching end event. The new regression test checks that B is still waiting when A ends late. We reviewed the change. We did not rerun the simulation on the revised version.

### Could a valid receipt hide a duplicate refund?

In [Agent Crashtest experiment 006b](https://github.com/munendra07-tech/agent-crashtest/blob/b882218ae4bb8169357cbef4cc1b5bdd3786b470/docs/experiments/006b-failing-lookup-results.md), a simulated refund succeeded before the tool reported an error. Sonnet 5.5 checked the refund history. When that check returned the true history or an explicit error, none of 150 trials produced a second refund. When a failed check returned an empty list, all 50 trials produced two.

Hii’s AI-assisted reanalysis matched [trial records](https://github.com/munendra07-tech/agent-crashtest/blob/b882218ae4bb8169357cbef4cc1b5bdd3786b470/results/model_retry_006b/20261210T235525Z.json) to [database rows](https://github.com/munendra07-tech/agent-crashtest/blob/b882218ae4bb8169357cbef4cc1b5bdd3786b470/results/model_retry_006b/20261211-sink-export.json) by order ID. In all 50 duplicate cases, the final answer included the second refund ID and omitted the first. The median gap between the two database timestamps was 3.14 seconds. In 47 cases it was under five seconds. These are intervals between recorded writes in one experiment. The study did not measure human response time.

**Check by order ID.** Looking up the receipt the agent supplied would verify a real refund while missing the other one. Before retrying, distinguish a successful search that found nothing from a search that failed. Record who had to discover the difference.

## Did the same problem come back?

Count every correction that cost someone time. To measure whether a fix held, count only later attempts that could have used it. Check which instructions, files or tests were available at the point of decision. Record overlapping work separately. If access is unclear, mark it unknown and report how many attempts you excluded.

On October 1, GitHub Next’s link checker [reported two links with no known replacement](https://github.com/githubnext/agentics/issues/382#issuecomment-5925471261). The next day, on the same repository revision, it [reported finding alternatives](https://github.com/githubnext/agentics/pull/385) and removing the links from its list of unresolved problems. The fix was still a proposal. Four more proposals (387, 390, 392 and 393) followed while 385 was open. Across both affected files, all five shared identical starting contents and identical proposed contents.

Keep the proposed repair linked to the open review until the result is verified on the destination branch. Track the instructions that informed the decision alongside the files being edited. In [PR 408](https://github.com/githubnext/agentics/pull/408), both cost-tracker files stayed identical while the checker gained an explicit rule against treating temporary failures as permanent removals.

Hii replayed [NK1’s file comparison logic](https://github.com/ailtron1ss-rgb/NK1/blob/dde3a39bbe6552e5c5e0e9c66c7c86b004d5319b/tools/neurok-os-readset.mjs#L151) on those public revisions using direct text equality in place of Git and digest operations. Tracking only the two targets missed the rule change. Adding the workflow caught it and still ignored [an unrelated change](https://github.com/githubnext/agentics/pull/391). Even a complete file comparison cannot tell whether an external page has come back online.

All five proposals were still open when [run 174](https://github.com/githubnext/agentics/actions/runs/37889417066) produced [PR 394](https://github.com/githubnext/agentics/pull/394). Before it merged, [a contributor changed the domain on one line](https://github.com/githubnext/agentics/commit/ce113b22890ef11f1312080d1f612f92b319aada), keeping the new path. [Run 175](https://github.com/githubnext/agentics/actions/runs/38209175601) started from that merge. Its [PR 399](https://github.com/githubnext/agentics/pull/399/files) proposed the exact reverse on that line. It closed without merging. Both runs reported success. The files establish what changed. Whether the second agent saw the reason for the edit remains unknown.

A return can also improve the test. [DeepNeuron’s follow-up](https://github.com/DeepNeuron/open-recursion/pull/281) added a case where both the visible total and latest result stayed unchanged after another job. Could the system safely reuse its saved history? Hii tried all 81 combinations of three job statuses and a retry status, with search counts of 1, 0, 0 and 1 respectively. In 27 combinations both visible values stayed the same when the third job arrived. Reusing the older history gave the wrong result after retrying the latest job in four of those 27. Saving fresh history matched full replay throughout.

**What if every job costs something?** In a separate [local checkpoint test](https://github.com/DeepNeuron/open-recursion/blob/28e897e6e2659bdc1920889d244a85857bdde8f8/playground/parallax/live/retry_restart.py), start with two successful jobs that used one search each. Replace both with one successful job that used two searches. The summary still says “completed, two searches.” Restart, then retry the latest job and let it fail after one more search. The fresh record says “failed, three searches.” Restoring the old record says “partial, three searches” because it still counts a success that the replacement removed. A useful recovery question is *which earlier work still counts?*

**Did the action happen twice?** In our [LangGraph test](https://github.com/langchain-ai/langgraph/issues/10345#issuecomment-8153831354), two branches ran together. One finished while the other paused for input. Moving the checkpoint clock back one millisecond across processes made the finished branch run again on resume. Both the control and the replay returned “ok.”

Count requests, executions and lasting changes separately. In a follow-up, the action was a SQLite insert with a unique request ID. The repeated execution left one row. A second request with identical content and a new ID added another row. This check protects the insert itself. If the action were sending a message, a local row alone could not tell us how many messages arrived.

For each return, ask what changed, what evidence the next attempt used, and what survived. A new test that catches a previously invisible error counts as progress even when the original question stays the same.

### When should the next attempt change course?

In [TUnit 2765](https://github.com/thomhurst/TUnit/pull/2765/commits), the final ten commits alternated between two versions of the entire repository. The [only difference](https://github.com/thomhurst/TUnit/commit/10a6e54b40cbd60f73548b826ebdceb31af5650a) was a test snapshot’s line number, 66 or 67. Ten different check IDs appeared in the preceding requests. The project later [removed the workflow](https://github.com/thomhurst/TUnit/commit/73923657c380caa0de3d828dcc9e0b500ba21b3d).

We tested a simple signal across 219 commits in a convenience sample of 15 TUnit pull requests. Compare the Git tree IDs of four consecutive commits, each directly following its parent. Flag A → B → A → B when A and B differ. Only 2765 and [2800](https://github.com/thomhurst/TUnit/pull/2800/commits) matched. Requiring five alternating commits missed 2800. The other cases were 2718, 2722, 2728, 2863, 2898, 2899, 2907, 2908, 2909, 2912, 2917, 2925 and 2926.

[Git’s own regression test](https://github.com/git/git/blob/b8df996a24bc06948c56486b388fbc1434fcb18b/t/t3501-revert-cherry-pick.sh#L187-L202) deliberately alternates two file states. We replayed its three successive reversals in a temporary repository with Git 2.56.1. All three commit titles matched expectations. In a second run we deliberately replaced the second reversal’s title with the first one before continuing. The second and third title checks now failed. Both runs produced the same five file states in the same order and triggered both thresholds.

Use the flag to ask which result the next attempt should establish and how to check it. In Git’s test, read the commit title. If that evidence is missing, leave the result unknown. The pattern alone cannot tell us who was working or how much attention it took.

## Who supplied the answer first?

A [Wechaty pilot](https://github.com/wechaty/wechaty/issues/3728#issuecomment-8130284317) reported that a fresh session used an earlier lesson when prompted. Its [follow-up discussion](https://github.com/wechaty/wechaty/issues/3728#issuecomment-8130637269) raised a question that applies here. What if the person volunteers the answer before the system makes its first decision?

Suppose an editor reminds the system to remove an expired exception. Save the first draft available before that reminder. If the draft already removed the exception, credit the earlier decision. If it kept the exception, record the error and check the revision. If no decision was observable yet, mark independent use unknown. Count the editor’s time in all three cases. Only include observable decisions made before help in the independent success rate, and report how many cases that excludes. People may step in earliest on the hardest tasks.

## Try coding three examples

These examples are fictional. All three end with a verified report.

1. A person adds a new research question while the report is running. The original task finishes independently. Count a change in scope. There is no observed restart.
2. A person returns to find the report stalled. They repeat the existing instruction and the job resumes. Record an attempted human restart. If the logs cannot establish whether the prompt triggered recovery, mark causality unknown.
3. The system requests permission to disclose confidential material. The person declines and selects a public source. Record a necessary judgment. A system that skips this check fails the authorization criterion even if it finishes faster.

Have two readers classify episodes independently before comparing their answers. Permit multiple labels when one exchange serves several purposes. Preserve disagreements and the evidence needed to resolve them.

## Did ordinary conversation help the work resume?

Record what the person intended, what information they supplied and what event caused the system to try again. A question about another subject can change the timing without supplying any missing instructions.

In a local replay of [Sutando’s task watcher](https://github.com/sonichi/sutando/blob/286287648b2bf0708d104f81354deced5068f366/src/agent/claude/task-watch-mod/hooks/register.ts#L1138-L1194), the first submission never returned. A second task arrived 45 seconds later. With no intervening turn, the watcher resubmitted at 600 seconds. A five-second turn starting at second 45 moved that retry to second 80. An unrelated question and an explicit request to resume produced the same timing. We used the project’s simulated clock and host. These times measure retry attempts in that fixture. They tell us nothing about how long a person waited in a live session.

Vary the client separately from the person. In a replay of [Dojo’s two-job screen](https://github.com/jataware/dojo/blob/a1a91446e52b2825759e17f30a518f4aecc6a3ad/ui/client/datasets/RunJobs.js#L79-L130), we ran the scheduling code with a simulated clock and two one-second jobs in a mock queue. With nobody watching, the open page started job B after 1.5 seconds. Delaying the first timer until second 60 delayed B until then. Closing the page before the timer left B unrequested. Mounting the screen afresh at second two requested A again with a forced restart. A running browser can supply something that looks like human supervision in a request log.

Where safe, replay the same interruption with silence, an unrelated turn and a direct reminder. If ordinary interaction accelerated recovery, report that separately from deliberate rescue. Count time spent on the person’s own unrelated work separately from time spent supervising the system.

## Test the claim

Compare matched tasks with and without AI assistance, alternating the order across participants. Hold the deadline, permissions and quality standard constant. Ask a reviewer who cannot see the condition to assess the outputs. Report verified completions per attempt, human minutes per attempt including failures, and how often a prior correction had to be repeated. Include work shifted to colleagues. Report system costs separately when available.

Keep the search attempts fixed and change how the agent groups them. In an isolated [news search test](https://github.com/ZhuLinsen/daily_stock_analysis/blob/1ebe2959716f6d8fa70404596a36e7ad9b82b232/src/search_service.py#L4554-L4570), source A failed and source B returned no matches. With both sources inside one tool call, the report said it used no news evidence. With separate calls, the [reporting code](https://github.com/ZhuLinsen/daily_stock_analysis/blob/1ebe2959716f6d8fa70404596a36e7ad9b82b232/src/services/empty_news.py#L133-L141) said the search failed. We used simulated responses and extracted Python functions, including the [evidence accumulator](https://github.com/ZhuLinsen/daily_stock_analysis/blob/1ebe2959716f6d8fa70404596a36e7ad9b82b232/src/agent/news_evidence.py#L230-L246). We did not run the full application.

Ask a reviewer which source needs another check. The wording “A was unavailable. B returned no matches” lets them retry A alone. Count the time spent reconstructing that distinction when the report omits it.

Before a wait, ask what the person wants to do next. They might want to keep thinking alongside the agent, switch tasks or leave for a walk. Afterward, ask whether they could do that, what brought them back and what they had to reconstruct. Separate a return by choice from a required decision or a check prompted by uncertainty. A person who wanted to leave and kept checking could look just as engaged as someone who chose to stay.

If apparent gains disappear after checking and rework are counted, the claim of saved human time fails for those tasks. If time falls while quality or control deteriorates, report the tradeoff. Even a reliable time saving cannot establish what an employer will do with staffing.

## Why the distinction matters

[Human–AI Collaboration at Scale](https://arxiv.org/html/2611.09902v1) describes 249,834 consumer Claude.ai conversations sampled in April and May 2026. In 78.7% of conversations classified as containing friction, users attempted active recovery. The study also classified how productive those exchanges appeared. Neither measure tells us how many minutes the person spent monitoring a job outside the chat. The sample excludes Claude Code and Cowork. Applying these questions to continuing agent work requires a separate test.

[METR’s early 2025 study, Appendix C.1.4](https://arxiv.org/pdf/2507.09089#page=20), estimates that developers spent about 9% of their time reviewing and cleaning AI output when AI was allowed, based on 44 issues with labeled recordings. Routine review can catch errors before they cost anyone else time. To estimate the extra work caused by a failure, compare review time on similar tasks and include any repair passed to the next person.

### What did the person come back to do?

A person accepts a suggestion, checks it and leaves it unchanged. Count the time spent checking. An edit and the reason for it each need separate evidence.

[Mozannar and colleagues](https://www.erichorvitz.com/Reading_between_the_lines_CHI_2024.pdf#page=10) report editing rates of 18% and 53% for accepted Copilot suggestions. Hii reproduced both numbers from the [released activity labels](https://github.com/microsoft/coderec_programming_states/tree/f24f92e35d44be902d04c559d36f8837be1bd523/data). The [Section 6 notebook](https://github.com/microsoft/coderec_programming_states/blob/f24f92e35d44be902d04c559d36f8837be1bd523/between_the_lines/user_study_analysis/section6.ipynb) counts an edit after prior verification, but counts verification after deferral. We applied the same rules to both groups.

| Activity at acceptance | Next activity was verification | Next activity was editing | Editing immediately or after verification |
| --- | ---: | ---: | ---: |
| Verifying the suggestion | 41/216 | 39/216 (18.1%) | 44/216 (20.4%) |
| Deferring review | 33/62 (53.2%) | 8/62 (12.9%) | 12/62 (19.4%) |

Within each of 21 sessions, we removed unknown labels and counted acceptances with a following observation. For the last column, we allowed consecutive verification steps before editing the last suggestion. We stopped at another acceptance, any other activity or session end. These are repeated observations from a small study. They cannot establish whether delaying review causes extra work or whether an edit fixes an error.

### What does a return to the screen tell us?

[Chou and colleagues](https://arxiv.org/abs/2610.33588) observed 11 developers at work. Hii reproduced their 33.4% average from the [public activity sequences](https://github.com/hank0982/DevsAsAIAgentsManagers/blob/eed3caf84ec1485c28305cd283f1336f27ceb90a/index.html). Following the visualization, we summed positive durations within each participant, calculated each category’s share and averaged those shares equally. Prompting accounted for 11.35% and checking AI responses for 22.08%. The [codebook](https://github.com/hank0982/DevsAsAIAgentsManagers/blob/eed3caf84ec1485c28305cd283f1336f27ceb90a/Data%20%26%20Codebook/activity-codebook.md) includes monitoring progress and inspecting finished work in the same category.

How often did a five-minute stretch include a check? In Hii’s reanalysis of the [activity records](https://github.com/hank0982/DevsAsAIAgentsManagers/blob/eed3caf84ec1485c28305cd283f1336f27ceb90a/Data%20%26%20Codebook/sequence-anon.json), **78.8%** of five-minute windows overlapped a “Check AI Response” segment. Counting only checks that began inside the window gave **76.7%**. A brief glance and a long review both count once per window.

We kept segments with known endpoints and positive duration. Within each person’s recorded span we started a full five-minute window at every whole second it would fit, including the start and excluding the end. We averaged the 11 individual percentages equally. The windows overlap. They describe how people spent observed work sessions and cannot establish how often an agent required attention or interrupted someone.

[ParallelPilot](https://arxiv.org/html/2609.33113v1) tested a different question. In 20-minute blocks, 14 of 16 developers finished all six tickets with coordination support, compared with 8 of 16 without ParallelPilot. Participants reported less effort tracking agents. The study did not require systematic code review. A follow-up should count the review and repair time before treating faster delivery as time returned to the person.

We tried to identify repeated checks by looking for three consecutive entries on one identified task — check AI, unknown or waiting, check AI. We found zero matches with all rows retained and one after dropping rows without positive duration. Neither count establishes a stall. A useful follow-up would ask what prompted the return, whether anything had changed and whether the person could leave again without taking action.

[Pu and colleagues](https://arxiv.org/abs/2610.27170) tested a side conversation that let people explore ideas without redirecting the working agent. In a 16-person study, time on other browser tabs fell from 35% to 13% of the wait. Participants reported less distraction and higher mental demand. The researchers paired interaction logs with participants’ accounts. One participant described using a phone while keeping the agent visible. A visible tab alone tells us little about whether someone felt free to leave.


### What if the reviewer leaves every word alone?

[DivEMT](https://aclanthology.org/2022.emnlp-main.532/) recorded 18 professional translators working in six languages. Hii compared the machine draft and submitted text in the [main dataset](https://huggingface.co/datasets/GroNLP/divemt/blob/9abd1d1cea118ad7a9946e7f1f5a1a29c2a01762/main.tsv) after applying the [authors’ 17 item exclusions](https://github.com/gsarti/divemt/blob/934c4106001adeaa982a882d063f33ce0a398217/notebooks/analysis.ipynb).

In 471 of 4,956 post-editing records, the two strings matched exactly. Median recorded editing time for those 471 was 11 seconds. Even the 266 with zero recorded keystrokes had a median of 9.3 seconds. These are segment times, which can include pauses. They cannot tell us how closely someone read the text.

For a review that ends with no changes, record the decision and any observed effort separately. Leave unmeasured attention unknown.

### Can a review change the work without a reply?

In [GitHub’s MCP server](https://github.com/github/github-mcp-server), we took the first 12 distinct pull requests in the repository’s inline review comments ordered by ascending comment ID (14, 15, 17, 16, 23, 25, 26, 28, 32, 35, 36, 43). We fetched each request’s full inline comments and formal reviews separately. Copilot wrote 12 of 16 inline comments. Nine requests had no human inline comment. All 12 had an approval from a separate user account.

On [#16](https://github.com/github/github-mcp-server/pull/16#discussion_r2001501425) ([commit](https://github.com/github/github-mcp-server/commit/7e8e73024e067018380d4b618b73f1d233090d2c)), [#17](https://github.com/github/github-mcp-server/pull/17#discussion_r2000481676) ([commit](https://github.com/github/github-mcp-server/commit/d533b16638fc6899d09114320f0c3b9147394f6d)), [#23](https://github.com/github/github-mcp-server/pull/23#discussion_r2002749053) ([commit](https://github.com/github/github-mcp-server/commit/981c2cb7808d76917df80f57f52ab62982a96392)), the only inline comment came from Copilot. In each case the pull request author’s account then committed the exact suggested line, crediting Copilot as co-author. The reviewed revision was the parent of the new commit. Two edits changed documentation and one changed a tool description.

A reply count would miss all three changes. A count of all comments would assign most of the writing to the bot. Neither tells us how long a reviewer spent checking the suggestion. Record the suggestion, who applied it and who approved the result separately. This small March 2025 example illustrates a measurement problem. It cannot establish whether AI increased anyone’s workload.

**Which version did the reviewer approve?** We compared the last recorded approval from another user before merge with the final pull request head. Eight of twelve commit IDs matched. These included all three examples above, where the full file tree at merge also matched the approved tree.

For the four mismatches we inspected the changes against their respective branch bases. [#28](https://github.com/github/github-mcp-server/pull/28#pullrequestreview-2711057756) added a comma to a README example and [#43](https://github.com/github/github-mcp-server/pull/43#pullrequestreview-2718691735) revised setup instructions. [#26](https://github.com/github/github-mcp-server/pull/26#pullrequestreview-2703047543) merged the main branch into the work in progress. In [#25](https://github.com/github/github-mcp-server/pull/25#pullrequestreview-2703553026), the final version extended the translation helper to [issue creation](https://github.com/github/github-mcp-server/blob/dd46f8a837018c0d676c3ef495f429840991f9b5/pkg/github/issues.go), which the approved revision did not cover. A different commit ID tells us where to look. It cannot tell us whether anyone checked the later changes informally or how much effort that took.

**What changed after approval?** In a separate Kubernetes example outside the twelve above, the author [paused an approved change](https://github.com/kubernetes/kubernetes/pull/144741#issuecomment-7863707207) to investigate a failing test. The author [corrected an outdated assumption in the test](https://github.com/kubernetes/kubernetes/pull/144741#issuecomment-7869801253) and [lifted the hold](https://github.com/kubernetes/kubernetes/pull/144741#issuecomment-7869817496). The approval stayed in place. A different contributor [reviewed the revision](https://github.com/kubernetes/kubernetes/pull/144741#issuecomment-7870924360), and the bot [recorded the file tree](https://github.com/kubernetes/kubernetes/pull/144741#issuecomment-7870926791) for that review.

The [reviewed revision](https://github.com/kubernetes/kubernetes/commit/141ac5b282808f781d5f38c360be94619d5ad08c) and [merge](https://github.com/kubernetes/kubernetes/commit/5a0d3e2fd9a437f38c0243f8f8c0dc8c726d3086) had different overall trees. All six files in the pull request matched exactly. Three other files accounted for the difference. Record who paused the work, who cleared it to proceed and which files changed between review and merge.
