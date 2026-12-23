# Codexandria

SengQT is learning by building this. Who writes what:

- **Claude may write:** everything that sengqt prompt.

No comments in code. Explain things in chat instead.

No slop, in code, guides or design:
- Write the least code that fully works. No unused code, no options nobody asked for, no helper that is used once and hides nothing.
- Use what the project already has before adding something new. No new package for a few lines.
- Clear names, no clever tricks. If a line needs explaining, rewrite it.
- Do not hide errors. Catch one only to tell the user what went wrong.
- Test with real data, and read your own diff before saying it is done.
- Guides: short, simple English, true facts, examples that were run. No filler, hype, emoji or made-up numbers. Say what was not checked.
- Design: use VS Code's own colours and controls. No decoration that does nothing.

Each fix gets its own branch, named `fix/short-name`, with only that fix in it. Commit only the files that belong to it.

Version 1 is: a search page in the side bar, open a result, five guides, extra folders. No new features until it works. Put new ideas in `ideas.md`.
Keep the "How this was made" part of the README true.
Tests: `npm test`. Try it: press F5 in VS Code.
