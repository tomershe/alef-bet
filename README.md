# Alef-Bet

A phone page for Rin and Liv to practice reading Hebrew with their tutor Alef-Bet. The buttons are in Greek. The letters, syllables and words are Hebrew with nikud.

Weeks 1–5 come from `index.json` and each `weekN/content.json`. Audio paths in those files (for example `week1/WELCOME.mp3`) are the files in the repo. Later weeks reuse earlier clips.

The home screen is a path of lessons. Rin and Liv each pick their name and keep their own stars and streak. A node opens one short practice (listen, play, read, story, or a treasure review). The gear is for a parent: Ξεκλείδωσε όλα opens every node. A long-press on a locked node does the same.

Open it at [https://tomershe.github.io/alef-bet/](https://tomershe.github.io/alef-bet/). On an iPhone: Safari → Share → Add to Home Screen. The home-screen name is Alef-Bet. No login.

The page is marked `noindex`. It is a private family page.

If a Pages deploy fails after a re-run of the same workflow, push a new commit to `main` instead of re-running that attempt. A re-run leaves two `github-pages` artifacts, and the deploy step will not publish.
