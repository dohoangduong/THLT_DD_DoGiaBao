# Git Workflow & Branch Sync (`DOGIABAO` & `main`)

This document defines the Git branching conventions, repository safety rules, and documentation placement standards for **Gays Station Fitness (`THLT_DD`)**.

---

## 1. Branch Conventions

- **`DOGIABAO`** *(primary working branch)*: All feature changes, refactoring, bug fixes, and verification must be committed on `DOGIABAO` first.
- **`main`** *(stable branch)*: Only receives verified code from `DOGIABAO` via `git merge DOGIABAO --no-ff`.

---

## 2. Standard Commit & Sync Workflow

After completing and verifying each task:

```powershell
# 1. Ensure you are on the DOGIABAO branch
git checkout DOGIABAO
git status

# 2. Create a clear progress commit (excluding node_modules/, .expo/, .env, *.log)
git add -A
git commit -m "type(scope): concise description of changes"

# 3. Push DOGIABAO to remote origin
git push -u origin DOGIABAO

# 4. Safely merge into main
git checkout main
git merge DOGIABAO --no-ff -m "chore(sync): merge progress from DOGIABAO into main"
git push -u origin main

# 5. Switch back to the primary working branch DOGIABAO
git checkout DOGIABAO
```

---

## 3. Mandatory Safety Rules

1. **Never** run `git push --force`, `git reset --hard`, or `git clean -fd` on shared branches in a way that discards history or overwrites work.
2. Always keep exclusions intact in [`.gitignore`](../.gitignore): `node_modules/`, `.expo/`, `dist/`, `.env`, `*.log`, `.DS_Store`, `Thumbs.db`.
3. **Documentation rule:** Keep only a concise [`README.md`](../README.md) in the root directory; store all design specs, API/database guides, workflows, and test reports inside `docs/` using `DOCUMENT_NAME.md`.
