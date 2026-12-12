# Zone Companion for Lovable

A clean-room redesign by **Aazim Ameen**: a small, local-only Chrome extension for people building with Lovable.

![Version](https://img.shields.io/badge/version-1.0.0-8b5cf6)
![Manifest](https://img.shields.io/badge/Chrome-Manifest%20V3-22d3ee)
![Privacy](https://img.shields.io/badge/data-local%20only-34d399)

![Zone Companion popup preview](preview.png)

## What it does

- Detects whether the active tab is a Lovable page
- Saves Lovable project shortcuts in `chrome.storage.local`
- Copies practical prompt starters for landing pages, responsive fixes, authentication, and design polish
- Opens Lovable quickly from the toolbar

## What it deliberately does not do

- No account switching or account pooling
- No credit bypass or limit evasion
- No cookies, auth tokens, page injection, or MAIN-world scripts
- No backend server, analytics, tracking, or remote code
- No hardcoded API keys

## Permissions

| Permission | Why |
|---|---|
| `activeTab` | Read the active tab title/URL only when the popup is opened |
| `storage` | Save project shortcuts locally in the browser |

## Install for development

1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Choose **Load unpacked**
4. Select this project folder

## Privacy

Shortcuts stay in the browser profile. The extension does not send tab data, prompts, or usage analytics to any server. See [PRIVACY.md](PRIVACY.md).

## Ownership

Copyright © 2026 Aazim Ameen. All rights reserved. See [LICENSE](LICENSE).

This is an independent companion tool and is not affiliated with or endorsed by Lovable.
