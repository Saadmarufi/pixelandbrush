# Website editor

Edit the website at **pixelandbrush.com/admin/edit** (password protected): text, photos, sections, sliders.
Publishing saves to this repository and GitHub Pages puts it live in about a minute. Every version is kept.

## Set it up once (free)

1. **GitHub key**: github.com → Settings → Developer settings → Fine-grained tokens → Generate new token.
   Repository access: *Only select repositories* → `pixelandbrush`. Permissions → Contents: *Read and write*. Copy the key.
2. **Cloudflare**: Workers & Pages → Create → Worker, name it `pb-editor`, deploy, then *Edit code*,
   paste `src/index.js` over what's there and deploy again.
3. In the worker: Settings → Variables and Secrets → add two **secrets**:
   - `ADMIN_PASSWORD`: a long password you don't use elsewhere (14+ characters)
   - `GITHUB_TOKEN`: the key from step 1

The editor expects the worker at `https://pb-editor.marufi-saad.workers.dev` (`API` in `admin/edit/editor.js`).

To change the password, change `ADMIN_PASSWORD`; everyone is signed out. When the GitHub key expires, repeat steps 1 and 3.

## What it can and can't change

Only the area between the menu and the footer, the page title and the description. The menu, footer, scripts, prices inside the
package calculator (`assets/calc.js`) and the free tools stay as they are. FAQ text also exists as structured data in the page's
`<head>`; after rewriting FAQ answers, update that too.
