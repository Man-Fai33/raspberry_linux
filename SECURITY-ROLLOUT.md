# Credential rotation before deployment

Historical credentials in public commits must be considered exposed. Do not reuse them or send them in messages. Merging source changes does not revoke anything.

1. Identify the actual deployment from your provider or hosting console. If still live, create a scoped database user (or rotate the old user's password) on that cluster. Use a separate random JWT_SECRET for each app, e.g. 32 bytes encoded in hex. Set secrets in the deployment environment, not the repository or image.
2. Deploy the frontend/backend pair together on Node 24, install from the npm lockfiles (npm ci), and test login, uploads and database access. A JWT change logs out existing sessions. Confirm whether other services use the database username before deleting it.
3. Revoke the old database credential and old JWT key anywhere they were reused. If the apps are retired, revoke old credentials directly. Do not preserve old key compatibility in JWT verification.
4. Check provider connection/audit records for unexpected use. Only consider rewriting Git history after rotation and coordination.

See https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository and https://www.mongodb.com/docs/atlas/security-add-mongodb-users/.

The API now returns only the logged-in profile. Passwords are not included in profile results. Legacy plaintext values are rehashed on successful sign-in; inactive accounts need an explicit password reset or controlled migration. If this was ever live, treat previously returned passwords as potentially exposed and coordinate resets; no DB migration has been run by this patch.

Use react/shopmanagement_system/server/.env.example to identify runtime settings. node_modules must be installed from the lockfile, not vendored. Do not expose CRA's developer server; serve the static production build. Existing CRA audit advisories are not resolved by this change.
