---
name: verify
description: Check a change to the open Study Hub before it is called done, sent for review or merged. Runs this repo's own checks, opens the hub at phone width, tries to break the change, and reports what ran and what it showed. Use after any edit to js/, css/, content/ or index.html, or when asked to verify, test or QA the hub.
---

# Verify a change

Prove the change works, or show where it does not. Report only what you ran and saw.

## 1. Know what changed

Run `git fetch origin main`, then `git diff origin/main...HEAD` and `git status`. Say in one line what someone should now see. List the pages it touches.

## 2. Run the checks

```
node .claude/skills/verify/verify.mjs
```

Add any page the change touches that is not already listed in `repo.mjs`, for example `node .claude/skills/verify/verify.mjs "/#learn/<lesson id>"`. If this branch started from another branch and not from `main`, add `--from=<that branch>`. Allow five minutes the first time.

It runs the checks in `repo.mjs`, then opens the hub at 390px and 320px and tries to break it: damaged saved data, code typed into boxes, a missing page, every button tapped twice, and the attempts written for this repo. When something fails, it runs the same check on the version the branch started from.

| Result | Meaning |
|---|---|
| PASS | Works. |
| NEW FAILURE | Worked before this change. Fix it, then run again. |
| OLD FAILURE | Already failing before this change, so it proved nothing about it. Never report it as coverage. |

Exit code 0 means no new failures, 1 means new failures, 2 means the run did not finish. A run that did not finish is not a pass.

## 3. Look at the screenshots

Open the pictures for the touched pages with the Read tool. Look for cut-off text, overlaps, empty boxes and labels too small to read. The script cannot see these.

## 4. Try to break this change

The script only knows general problems. Make at least three attempts aimed at what this diff does, in a real browser at 390px when it shows on screen. Keep test scripts outside the repo. Good places to start:

- An exam date of today, in the past, and years away.
- A study pack with no questions, one question, or a repeated id.
- A backup from the older version. Progress must survive.

If an attempt finds a real problem that could come back, add it to `attempts` in `repo.mjs`.

## 5. Report

Lead with one of: **Verified**, **Problems found**, or **Could not verify**. Then:

- **Ran:** each command and check, with counts.
- **Showed:** new failures with the exact message, and what you saw in the screenshots.
- **Tried to break it:** each attempt and what happened.
- **Not covered:** old failures, anything you skipped, and always lesson making with a real Claude key, real iPhone Safari and screen readers.

## Limits

This repo is public and GitHub Pages publishes `main`. Do not use a real API key to test. Do not weaken a test to make it pass, and do not merge.
