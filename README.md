# Kubbo plugins for Claude Code

## kubbo-factory

Work your [Kubbo](https://kubbo.ink) software factory's tasks from your own Claude Code. Kubbo keeps the queue, the
approvals and the trace; your Claude Code does the work, with **your Claude login and your git**. Kubbo never sees
either.

### Install

1. In Kubbo: **Settings → Code**. Set the repos you want to work locally to *A person's Claude Code*, then
   **Connect my Claude Code** and choose them. Copy the token (it is shown once).
2. In Claude Code:

   ```text
   /plugin marketplace add KubboAI/kubbo-claude-plugin
   /plugin install kubbo-factory@kubbo
   ```

   Claude Code asks for your Kubbo token and keeps it in your system's secure store. If it does not ask, run
   `/plugin configure kubbo-factory@kubbo`.
3. Type `/kubbo-factory` to take the next task.

### How a task goes

1. `/kubbo-factory` takes the oldest task of your repos and Kubbo's instructions for its phase.
2. **Plan:** Claude reads the code and sends the plan. A person approves it in Kubbo. Nothing is written before.
3. **Implement:** run `/kubbo-factory` again. Claude works in a separate git worktree on the task's branch
   (`kubbo/<task>`), with a tester and a reviewer subagent, pushes the branch and asks Kubbo to open the PR. Kubbo checks
   the branch (it starts where the work started and does not touch `.github/`) before opening it.
4. A person approves the PR in Kubbo and merges it on GitHub. Changes asked in Kubbo or in a GitHub review come back as
   a `fix` phase.

Your Claude Code never merges, never deploys and never pushes anywhere but the task's branch.

Each Claude Code session works its own task: one token works up to 3 tasks at once, one per session, and
`/kubbo-factory` resumes the session's own task. To pick up the task of a session you closed, name it:
`/kubbo-factory TOC-5` moves it to this session. Since 0.3.0 the plugin sends the session's id with `next_task`, which
needs Kubbo's server with KUB-391; an older server ignores it and keeps one task per token.

### Troubleshooting

- **`/kubbo-factory` says there is nothing to do.** In Kubbo (**Settings → Code**), check that the repo is set to
  *A person's Claude Code*, that your token includes that repo, and that the Linear project linked to the repo has a
  task with the `agent-ready` label. Click **Read the tasks again**: if Kubbo flags a problem on the task, it says what
  is missing.
- **Kubbo's MCP server answers 401.** The token was revoked or pasted wrong. Set it again with
  `/plugin configure kubbo-factory@kubbo`, then run `/reload-plugins`.
- **The `mcp__plugin_kubbo-factory_kubbo__*` tools do not show up.** Run `/reload-plugins`, or restart Claude Code.

### What it sends to Kubbo

- The tools it calls on Kubbo's MCP server (`next_task`, `request_plan_approval`, `open_pr`, `report_failure`), and
  with `next_task` the id of the Claude Code session asking.
- While it works a task, a short trace of each tool it uses (tool name, and the first 400 characters of its input and
  output), so the person who approves sees how the work was done. Kubbo keeps it only for the session that took the
  task, and drops it otherwise. Secrets Kubbo knows are scrubbed.

### Privacy

Kubbo's privacy policy: https://kubbo.ink/privacidad/. Revoke the token any time in Kubbo (Settings → Code).
