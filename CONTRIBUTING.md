# Contributing to IndustrialViz

The first scenario is small enough to read end to end. Start with the [HORS walkthrough](README.md#worked-example) and scrub through the transfer from truck to conveyor in Remotion Studio.

## Run the project

Use Node.js 22 or 24 and npm. From the repository root, run `npm ci`, then `npm test`. Run `npm start` to preview a change. The [README](README.md) covers rendering and Blender import.

## Check who will be credited for a commit

Run `git var GIT_AUTHOR_IDENT` in your clone before your first commit. GitHub uses the email in the angle brackets to link the commit to your profile. Signing in to push establishes who can write to the repository. Git records the author separately.

If the address is missing or incorrect, copy your GitHub-provided noreply address from [GitHub email settings](https://github.com/settings/emails). In the commands below, replace both placeholders with your own values.

```sh
git config --local user.name "Your display name"
git config --local user.email "Your GitHub noreply address"
git var GIT_AUTHOR_IDENT
```

These settings apply to future commits in this clone. After pushing, open the commit on GitHub and check that the author links to your profile.

## Where a change belongs

- Put a reusable machine in `src/machines/`. Return its Three.js group and the controls another scene needs.
- Keep HORS-specific positions and choreography in `src/yard.js`. Compute each pose from the frame time so that scrubbing backward works.
- Put changes to the overpayment calculation in `src/economics.js`. Include a worked example with units and update the affected tests in `test/`.
- Keep model imports self-contained. For a cab, document its orientation and check a still using the exported GLB.

## Opening an issue or pull request

For a rendering issue, include the Node version, operating system, command, frame number and a shareable props file. Small synthetic inputs make an issue easier to reproduce. For a scene change, attach a before-and-after frame from the same timestamp. For a calculation change, give the inputs and expected result.

Fork the repository, make the change on a branch and open a pull request against `main`. Describe what changed and which commands you ran. GitHub Actions runs the tests on Node 22 and 24. Original code and assets contributed to this project are distributed under the [MIT License](LICENSE). Identify the source and license of any third-party material.
