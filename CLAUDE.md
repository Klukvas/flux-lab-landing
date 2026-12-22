# flux-lab.dev

Stage: prod

## Deploy

- **Deploy:** merge a PR into `main`. `.github/workflows/deploy.yml` builds the image
  `flux-lab-landing:sha-<commit sha>`, pushes it to Docker Hub, then over SSH writes
  `IMAGE_TAG` into `/opt/flux-lab-landing/.env` and runs `docker compose up -d` there.
- **Watch:** `gh run watch $(gh run list --workflow deploy.yml --branch main --limit 1 --json databaseId --jq '.[0].databaseId') --exit-status`
- **Rollback:** `git revert -m 1 <merge-sha>` on a branch, open a PR, merge it (CI gates it,
  deploy.yml ships the revert).
  Emergency (when CI or the deploy workflow is broken): on the server, in
  `/opt/flux-lab-landing`, set `IMAGE_TAG=sha-<previous good sha>` in `.env`, then
  `docker compose up -d && docker compose restart nginx`.
- **Smoke:** `curl -s -o /dev/null -w '%{http_code}' https://flux-lab.dev/en` → `200`.
