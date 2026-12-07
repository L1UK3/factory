# Local software factory

```
phone / github.com ──► GitHub ◄── polls ── PC: orchestrator ──► one container per issue
phone (Claude app) ──────────────────────► PC: control container        ▲
Windows laptop (VS Code) ── Tailscale + SSH ──► PC ── docker exec ──────┘
```

## 1. PC (Linux, or Windows with WSL2 Ubuntu)
- Install Docker Engine **inside Linux/WSL** (not Docker Desktop: the same-path mounts assume a native daemon), plus `openssh-server` and Tailscale.
- Add yourself to the `docker` group. Stop the PC sleeping. On WSL, enable systemd and make sure WSL stays running.

## 2. Repo (once)
Protect the base branch and require your CI checks. Nothing else goes in the repo.
The engineering skills (`triage`, `implement`, `tdd` and the ones they call) live in this folder's `skills/`,
copied from mattpocock/skills (MIT, see `skills/LICENSE`). They are mounted read-only at
`/home/agent/.claude/skills` in every agent container; their tracker and label settings are in `sandbox/claude/CLAUDE.md`.
Startup checks that the three exist. Edit `skills/` to change them; no rebuild needed.

## 3. Factory
    mkdir -p ~/factory-repos
    git clone https://github.com/you/myapp ~/factory-repos/myapp
    git clone https://github.com/you/myapp ~/factory-repos/myapp-control
    cp .env.example .env && chmod 600 .env     # fill it in; FACTORY_DIR is this folder
    # paste your LAPTOP's public key into sandbox/authorized_keys
    docker compose build
    docker compose run --rm control claude auth login          # full login, needed for phone
    docker compose run --rm control claude remote-control --spawn worktree   # accept prompts, then Ctrl+C
    docker compose up -d
    docker compose logs -f orchestrator

## 4. Windows laptop
Install Tailscale and VS Code "Remote - SSH". In `%USERPROFILE%\.ssh\config`:

    Host pc
      HostName <pc tailscale name>
      User <linux user>

    Host factory-*
      User agent
      ProxyCommand ssh pc /home/<linux user>/factory/ssh-proxy.sh %n

Set up key login to `pc` (add the same public key to `~/.ssh/authorized_keys` on the PC).
VS Code: Remote-SSH: Connect to Host → `factory-12` → open `/home/agent/workspace`.
Run `claude` in the terminal for your own prompts.

## Daily use
| You do | Factory does |
|---|---|
| Open an issue | Triages it (`needs-info`, `ready-for-agent`, ...) |
| Open an issue that's too big | Triage files smaller `ready-for-agent` issues with `Blocked by` links and marks the original `ready-for-human` as a tracking issue |
| Reply to a `needs-info` issue | Triages again |
| `ready-for-agent` (set by triage or `/to-tickets`) | Builds it once blockers close, opens a PR |
| Comment on PR + `rework` | Adjusts and pushes |
| `ship` | Waits for checks, squash-merges only after reported checks pass |
| `hold` | Leaves it alone while you edit |
| Remove `agent-failed` | Retries |

Issues triage files count as yours only if `GH_TOKEN` belongs to `OWNER`; otherwise they are never built.
Close the tracking issue yourself once its parts have shipped.
Labels are used because GitHub won't let you approve your own PR.
Add `hold` before editing over SSH. Commits you make are pushed after you remove it.
Phone: open the Claude app's Code tab and pick `factory`; ask it to file issues or add labels with `gh`.

## Token use
Polling, labels, pushing and merging use no model calls. Triage uses the cheaper model, one run per event,
capped by `MAX_RUNS_PER_DAY` and `MAX_PARALLEL`. Failures don't retry on their own.
`implement` calls `code-review`, which starts two sub-agents; edit `skills/code-review` to save more.
`MAX_ENVS` caps persistent issue/PR workspaces; PR automation waits for a slot when the cap is reached.

## Limits
- Use only on **private repos you trust**. Agents run without permission prompts, have network access,
  hold your Claude token and can write to the factory clone's `.git`. Containers are not a hard boundary.
- The control container has your `GH_TOKEN`; keep its permission prompts on.
- A classic `GH_TOKEN` reaches every repo its account can. If you use a bot account, keep `OWNER` as you.
- Not yet run end to end: images were never built and no live GitHub or Claude calls were made.
  Start with one tiny issue and watch the logs.
- If no checks are reported, the factory removes `ship`; configure CI and add `ship` again after checks appear.
- Restarting the orchestrator recreates environments: installed packages and SSH-side files outside the
  workspace are lost.
- Add project toolchains to `sandbox/Dockerfile`, then rebuild.
- Agent commit rules (small, short, no Claude attribution) live in `sandbox/claude/`; edit them there, then rebuild.
  `sandbox/commit-msg` rejects long subjects and Claude credits in every container, and the orchestrator
  refuses to push commits that break them (`commitProblems` in `orchestrator/rules.mts`; keep the two in step).
- `library/README.md` (React templates to reuse) is mounted read-only at `/opt/library` in every agent container; edits apply without a rebuild.
