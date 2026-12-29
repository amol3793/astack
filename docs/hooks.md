# Hooks

astack's hooks load context. None of them asks, denies or blocks.

```
  SessionStart       session-start.cjs   spine + this repo's product context
  UserPromptSubmit   router.cjs          names the skill you probably want
```

The four that did (`careful`, `commit-gate`, `secret-scan`, `routing-gate`) were removed on
2026-12-29 at the owner's request. Reasons and what reopens it: D009 in
`docs/architecture/decisions.md`. Their rules still stand as text in `context/spine.md` and
the `ship`, `verify` and `model-routing` skills.

## `session-start.cjs`

Reads the working directory and loads, in order:

1. `context/spine.md` — always, ~90 lines
2. `context/products/<repo>.md` — only when you are in that repo
3. `~/.astack/lessons.md` — if it exists and is non-empty

That is the whole context-layer mechanism. Nothing else loads until a skill asks for it.

## `router.cjs` — the one that means you can forget

Fires on every prompt you type. Scores it against patterns drawn from two months of
your real prompts, and if one skill clears the threshold, injects a single line naming
it.

Three design rules, each learned from watching 350 skills go unused:

- **One recommendation, never a menu.** A menu is what astack exists to escape.
- **Silence unless the score clears 3.** A router that fires on everything gets
  ignored exactly the way a 285-skill listing does.
- **Never fires when you already named a skill**, or on a prompt under 12 characters.

21 routing cases and 7 silence cases are pinned in `test/validate.cjs`, including
prompts taken verbatim from your own transcripts — typos and elliptical phrasing
included, because that is how you actually type. When the router gets something wrong,
fix the weight and add the case. Accuracy that is not tested is not accuracy.

Measured against 12 real prompts from your history: 12/12 — it fired when a skill
helped, and stayed silent when none did.

```bash
echo '{"prompt":"lets do the pending stuff"}' | node hooks/router.cjs
```

## Off switch

```bash
ASTACK_ROUTER=off
```

## Adding a hook

0. It must not ask, deny or block (D009). `test/validate.cjs` fails if it can.
1. Write `hooks/<name>.cjs` using `readInput()` from `lib.cjs`.
2. Register it in `hooks/hooks.json`. `UserPromptSubmit`, `Notification`, `Stop` and
   `SubagentStop` take **no** matcher; the others do.
3. Add behaviour cases to `test/validate.cjs`. A hook without tests is a hook that
   will one day silently stop firing and nobody will notice.
4. `node test/validate.cjs`.

## Valid hook events

`SessionStart`, `UserPromptSubmit`, `PreToolUse`, `PermissionRequest`, `PostToolUse`,
`PostToolUseFailure`, `Notification`, `SubagentStart`, `Stop`, `SubagentStop`,
`PreCompact`, `InstructionsLoaded`, `TeammateIdle`, `TaskCompleted`.
