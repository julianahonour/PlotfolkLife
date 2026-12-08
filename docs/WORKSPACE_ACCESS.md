# Package access and Reddit authentication

This document records the original second-PC environment failure. On the main PC, clone `https://github.com/julianahonour/PlotfolkLife.git` and rerun the checks there. The `cd /home/angela/threadville` path below applies only to the recovered second-PC checkout. No Reddit registration or deployment was completed during the GitHub migration.

## Verified in the Codex workspace

- WSL2 kernel, Node 26.14.0, npm 11.21.3 and the official npm registry.
- Strict TLS is enabled. npm reports no custom CA file or configured HTTP(S) proxy. No proxy or extra CA environment variable was present in the diagnostic output.
- The resolver uses the WSL-generated nameserver. DNS lookups and npm ping failed. curl stopped before TLS negotiation.
- A direct socket operation to the WSL nameserver and an independent loopback bind returned EPERM. The current execution policy disallows sandbox elevation. WSL’s networking-mode query also hit a denied socket.
- No global Devvit CLI, cached Devvit package, installed game dependencies or detected Devvit auth directory. An offline Devvit CLI invocation returned ENOTCACHED.
- The sandbox restriction is established. The host and ordinary WSL terminal’s connectivity cannot be established from this session.

## In a normal Ubuntu terminal on the second laptop

Open Ubuntu separately from Codex and run:

```sh
cd /home/angela/threadville
node -v
npm -v
npm config get registry
npm config get strict-ssl
getent ahosts registry.npmjs.org
curl -I --max-time 10 https://registry.npmjs.org/
npm ping --fetch-retries=0 --fetch-timeout=10000
```

If these succeed, the working terminal can continue directly:

```sh
npm install
npm test
npm run build
npm run report:bundle
npx playwright install --with-deps chromium
PLOTFOLK_BROWSER_BUILD=1 npm run test:browser
npx devvit whoami
```

If Chrome on Windows can reach the registry and the ordinary Ubuntu terminal cannot, test again after restarting the WSL instance from Windows with `wsl.exe --shutdown`. That command stops running WSL processes. Check the Windows VPN, proxy and WSL DNS tunneling if the split persists. Restore normal DNS and HTTPS using the machine’s supported configuration. If both Windows and Ubuntu fail, check the host’s internet, VPN, or proxy first. Keep TLS certificate validation enabled.

If Devvit reports that you are signed out, run `npx devvit login`. Open the authorization URL it prints in Chrome and finish Reddit’s approval page, then rerun `npx devvit whoami`. If the browser callback cannot reach WSL, use the documented `npx devvit login --copy-paste` flow and paste the one-time code into your own terminal. A Chrome Reddit sign-in and CLI authorization are separate.

Use a dedicated test subreddit and run `npx devvit playtest YOUR_TEST_SUBREDDIT`. Run `npx devvit upload` once the judging build is ready, install the uploaded version and create the post from the Plotfolk Life moderator menu.

- https://developers.reddit.com/docs/guides/tools/devvit_cli
- https://developers.reddit.com/docs/guides/tools/playtest
