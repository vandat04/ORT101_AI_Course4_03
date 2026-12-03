---
description: Run the test suite, fix failures in source code (never in tests), repeat up to 3 times
argument-hint: [optional test file or pattern]
---
Run `npm test $ARGUMENTS` inside `physlab-gear/`.

If all tests pass, reply with a one-line summary and stop.

If tests fail:
1. Summarise each failure in one line (test name -> reason).
2. Fix the SOURCE code. Do NOT edit files under `tests/` or `e2e/`.
3. Run the tests again. Repeat at most 3 times.
