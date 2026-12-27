# Recovery

The baseline is commit `240684ed3189c197fd1f40990ac7a4d7c1ca8e58` on `main`. The prototype has not changed `main`.

- **Discard the prototype:** close the pull request without merging. Nothing else is affected.
- **See the baseline:** `git worktree add ../baseline 240684e`
- **Undo after a future merge:** `git revert -m 1 <merge commit>`, then push through a pull request. This keeps the history.
- **Move to another host:** copy `site/` as it is. All links are relative.
- **Rebuild from nothing:** clone, then run `scripts/setup`, `scripts/check` and `scripts/run`.

The full 2026 Next.js draft, with all its photos, is kept outside this public repository in the owner's private project files, with SHA-256 checksums. The same place holds a Git bundle of the baseline.

Before publishing, add the chosen host's own rollback steps here and try them once.
