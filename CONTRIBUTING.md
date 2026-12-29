# Contributing

Start with a focused issue using the relevant template. Include the affected task, expected result and a synthetic example. Discuss large changes first. Follow the [code of conduct](CODE_OF_CONDUCT.md) and use [private reporting](SECURITY.md) for security concerns.

Fork the repository, clone the fork and create a branch with `git switch -c fix/short-description`. Use Node 24, run `npm ci` and start `npm run dev`. Reproduce the issue in a test before changing behavior. Keep the core independent of React and network services.

For heuristics, follow the [developer guide](docs/developer-guide.md). Explain false positives, intended audience and linguistic bias. Never attribute an editorial threshold to a standard without evidence.

Run `npm run format` and the [verification suite](docs/testing.md). Review the diff for private text, generated output and unrelated changes. Push your branch and open a pull request with evidence, relevant issue links and screenshots for visual changes. Contributions must be compatible with the MIT license.
