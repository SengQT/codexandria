# Use git

Git saves versions of your project, called commits. You can go back to any of them. GitHub is a website that keeps a copy and lets others work with you.

## Once on each computer

```sh
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git config --global init.defaultBranch main
```

The name and email are saved in every commit. If the project is public, so are they. GitHub can give you an address that hides yours, under **Settings > Emails**.

## Where your work is

| Place | What it is | How it gets there |
|---|---|---|
| Your files | What you see in VS Code | You save the file |
| The staging area | What goes in the next commit | `git add` |
| Your commits | Saved versions on this computer | `git commit` |
| GitHub | The copy online | `git push` |

## Every day, in this order

```sh
git switch main
git pull
git switch -c add-search
```

Get the newest version and start a branch. A branch is a separate line of work, so `main` keeps working while you try things. Now change some files, then:

```sh
git status
git diff
git add search.js
git commit -m "Add search by title"
git push -u origin add-search
```

| Command | What it tells or does |
|---|---|
| `git status` | Which files changed, and which are staged. Run it whenever you are lost |
| `git diff` | The exact lines you changed. Read them before every commit |
| `git add search.js` | Puts this file in the next commit |
| `git commit -m "..."` | Saves the version |
| `git push -u origin add-search` | Sends it to GitHub. Next time, `git push` is enough |

Commit when one small thing works. Say what the commit does, such as "Add search by title", not "changes".

## Put a project on GitHub

Make a new, empty repository on GitHub, without a README. Then, with your own address:

```sh
git remote add origin https://github.com/your-name/book-list.git
git push -u origin main
```

## Pull requests

A pull request asks to put your branch into `main`. It shows all the changes in one place, so you or others can check them first.

1. Push your branch.
2. Open the repository on GitHub and choose **Compare & pull request**.
3. Say what changed and how you tested it.
4. Read the **Files changed** tab. Fix what you find, commit and push. The pull request updates by itself.
5. Choose **Merge**.

Then clean up on your computer:

```sh
git switch main
git pull
git branch -d add-search
```

`-d` refuses if the branch has work that is not merged. That can also happen after a "squash" merge on GitHub, because the commits there are new ones. Check the pull request says **Merged** before you use `-D`.

## Undo a mistake

| What happened | Command | What you lose |
|---|---|---|
| I staged the wrong file | `git restore --staged notes.txt` | Nothing |
| I want this file back as it was | `git restore notes.txt` | Your unsaved changes in it, for good |
| The last commit has a bad message | `git commit --amend -m "Better message"` | Nothing. Only before you push |
| I forgot a file in the last commit | `git add notes.txt`, then `git commit --amend --no-edit` | Nothing. Only before you push |
| I want to undo the last commit but keep the work | `git reset --soft HEAD~1` | Nothing. Only before you push |
| A pushed commit is wrong | `git revert <commit>` | Nothing. It adds a new commit that does the opposite |
| I committed on `main` instead of a branch | See below | Nothing |
| I need a file from an old version | `git restore --source <commit> notes.txt` | Your unsaved changes in it |
| I need to put my work away for a moment | `git stash -u`, later `git stash pop` | Nothing |

`git log --oneline` lists the commits. Use the short code at the start of a line as `<commit>`.

**Committed on `main` by mistake, not pushed yet:**

```sh
git branch add-search
git reset --keep HEAD~1
git switch add-search
```

The first line keeps the commit on a new branch. The second takes it off `main`. `--keep` stops instead of throwing away unsaved changes.

Do not amend or reset commits that others may already have. Use `git revert` for those.

## Commands that can lose work

| Command | What it destroys | Can you get it back? |
|---|---|---|
| `git restore file` | Changes you did not commit | No |
| `git reset --hard` | Changes you did not commit, and commits leave the branch | The commits yes, the changes no |
| `git clean -fd` | Files git does not know | No. Run `git clean -nd` first to see the list |
| `git branch -D name` | A branch that is not merged | Yes, with the reflog |
| `git stash drop` | Stashed work | Sometimes |
| `git push --force` | Commits on GitHub, also from other people | Only if someone still has them |

If you must force a push on your own branch, use `git push --force-with-lease`. It stops if someone else pushed in the meantime.

**The rule:** what you committed can nearly always be saved. What you never committed cannot. When you are unsure, commit first.

### Get lost commits back

Git keeps a diary of where you were:

```sh
git reflog
```

```text
47bb3f1 HEAD@{0}: reset: moving to HEAD~1
8a1c5f0 HEAD@{1}: commit: Add search by title
```

Find the line from before the mistake, and put a branch on it:

```sh
git branch rescue 8a1c5f0
```

By default git keeps such commits for at least 30 days. The reflog is only on your computer, and a new clone does not have it.

VS Code can also help with work you never committed: open the file, then look at **Timeline** at the bottom of the Explorer.

## Merge conflicts

A conflict means two branches changed the same lines, and git wants you to choose.

```sh
git switch add-search
git merge main
```

```text
CONFLICT (content): Merge conflict in notes.txt
Automatic merge failed; fix conflicts and then commit the result.
```

The file now holds both versions:

```text
<<<<<<< HEAD
Search by title
=======
Search by author
>>>>>>> main
```

The part above `=======` is from the branch you are on. The part below is from `main`.

1. Edit the file until it is right. That can be one version, the other, or a mix.
2. Delete the three marker lines.
3. Run the app and its tests.
4. `git add notes.txt`, then `git commit`.

To stop and go back to before the merge: `git merge --abort`.

Small branches that you merge often have fewer conflicts.

## I pushed a password or key

1. **Make it useless now.** Go to the service that gave you the key, delete it and make a new one. Do this first. Bots look for keys on GitHub, and someone may already have it.
2. Look at the service's log or bill for use that was not yours.
3. Put the new key in `.env`, and check that [`.gitignore`](files/gitignore.md) lists `.env`.
4. Take the file out of git but keep it on your computer: `git rm --cached .env`, then commit and push.

The old key stays in the old commits. Once it no longer works, that is usually fine. Making the repository private or deleting the file does not make the key safe again.

If what you pushed can't be changed, such as someone's address, the history must be rewritten. Follow GitHub's page "Removing sensitive data from a repository".

If you only committed it and did not push, `git reset --soft HEAD~1` undoes the commit. Then take the key out and commit again.

## If it does not work

| You see | Try |
|---|---|
| `not a git repository` | You are in the wrong folder, or you did not run `git init` |
| `Updates were rejected` or "fetch first" | GitHub has commits you do not have. Run `git pull`, then push again |
| `Need to specify how to reconcile divergent branches` | Run `git pull --no-rebase` to merge the two |
| `You are in 'detached HEAD' state` | You are looking at an old commit. Go back with `git switch main`. If you committed there, first run `git switch -c my-work` |
| `nothing to commit` | Save your files in the editor, and check that `.gitignore` does not skip them |
| A strange text screen after `git commit` | You left out `-m`. In Vim, type `:wq` and press Enter after you write a message, or `:q!` to cancel |
