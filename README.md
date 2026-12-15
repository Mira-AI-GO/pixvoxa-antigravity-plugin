# PixVoxa Toolkit

Prepare product photos, update only changed lines in multilingual dubs, and turn PPTX files into versioned HTML presentations in one PixVoxa project.

This repository is the plugin. The plugin root is `.` and the manifest is `./plugin.json`. Install only this bundle. It registers one Streamable HTTP server at [PixVoxa MCP](https://pixvoxa.com/mcp). For setup and troubleshooting, visit the [connection guide](https://pixvoxa.com/en/mcp).

## Connect

1. From the repository root, run `agy plugin validate --strict .` followed by `agy plugin install .`. Alternatively use the client instructions in the connection guide. Avoid adding a duplicate server.
2. Sign in to PixVoxa in your browser and review the requested access. Read access covers project files, jobs and your balance. Write access covers uploads and project changes. Generation access allows quoted jobs. Optional renewable access lasts up to 90 days. Revoke access in Connections.
3. Ask the agent to list existing projects and read the catalog before selecting any files. A local checkout needs no developer keys. Optional file helpers in `scripts/` require Node.js 22 or later.

## Workflows

| Skill | Example request |
| --- | --- |
| `pixvoxa-product-photos` | Prepare a 2K white-background sample and a reusable transparent cutout for the first catalog item. |
| `pixvoxa-dubbing` | Compare the updated subtitle file with the published demo and quote only the changed Japanese lines. |
| `pixvoxa-presentations` | Keep the release deck text, redesign slide 1 and quote a private HTML presentation. |
| `pixvoxa-presentation-revision` | Correct the headline on slide 4 of the saved HTML without rebuilding the original PPTX. |

In a new export, use **F** for fullscreen, **P** for presenter view, **G** to jump and **E** to edit temporary speaker cues. Open the audience window and move it to the shared display. Speaker cues stay in the presenter window and disappear on reload. A private playback link is valid for 24 hours. Anyone with it can view and save the deck.

## Project data and credits

Only upload files you have permission to process. Originals and outputs persist in the connected PixVoxa account. Do not commit downloaded customer files, access tokens or temporary upload forms. For batch uploads, supply a private manifest containing a `files` array of objects with `path` and `prepared` fields from `creative_assets_prepare`. Use a fresh output path and inspect each result before calling `creative_assets_complete`.

Quotes do not start generation. Confirm the maximum credits before submitting a paid job. Use the returned job IDs to check uncertain submissions. Reuse saved project and version IDs for edits. The MIT license covers the plugin code. The hosted service uses [PixVoxa credits](https://pixvoxa.com/en/pricing).

[Privacy](https://pixvoxa.com/en/privacy) · [Terms](https://pixvoxa.com/en/terms) · [Content standards](https://pixvoxa.com/en/acceptable) · [Support](mailto:hello@pixvoxa.com)

Published by Mira AI Limited. The PixVoxa icon uses Lucide artwork. See [icon license](assets/LUCIDE-LICENSE.txt).
