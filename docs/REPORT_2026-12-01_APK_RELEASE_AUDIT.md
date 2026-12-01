# Sijil connected APK readiness audit — 2026-12-01

## Verified and corrected
- Existing repository main synchronized to b59d5fa (no unrelated changes); original Android package, Expo owner/project and signing material retained.
- Removed unreachable fake ledger data, mock transactions and local acceptance/approval branches from customer and merchant screens; removed unused phone-auth component and old preview wording. Legacy /phone route only redirects to real sign-in.
- Fixed dual-role merchant queries: RLS permits the user to see businesses they own and shops where they are a customer, so merchant home, list, add-customer, details and transaction selection now explicitly scope to the user's owned business. Customer shop details verify customer ownership before loading ledger data.
- Added static regression checks for owner scoping and absence of preview branches.
- Set Android versionCode 5. Added existing Sijil logo from the local device as launcher icon (120px source; replace with full-resolution brand asset before store release).
- Confirmed previous EAS build 4076aa94-27c6-45ef-953d-e66e44f96cc4 FINISHED, versionCode 4, pre-auth-change AAB: https://expo.dev/artifacts/eas/CdmaoVqB-IZBADKhrPuiCgQA5ILBJxM1C1r5Fb71YIc.aab .
- Live HTTP 200 from staging auth settings: Google=true, email=true, phone=false. This establishes provider flags, not real user sessions or SMTP delivery.
- EAS preview contains public Supabase URL and publishable key for dnbcgrcfwusswfvcdlzs. It does NOT contain the public Android RevenueCat SDK key. EAS production environment has no variables. No secret material is committed.
- Initial and post-hardening TypeScript, 12 unified static checks, email auth mock tests, package identity checks, public policy HTTP checks, and Android Metro export passed. Actual on-device tests are still required.

## Release disposition
- A connected APK is intended for manual QA only: same package, real staging backend, no demo mode. It is not a production release or proof of actual store billing.
- Actual sign-in with both methods, custom SMTP delivery to external accounts, cross-account invite/approve/dispute and credit ceiling, live push, and RevenueCat purchase/restore/expiration must be verified. No ADB device attached at audit time.
- Android RevenueCat public SDK key and actual production environment must be configured. Full Badini localization is missing (actual supported locales are Arabic and Sorani). Visual/RTL and accessibility acceptance on Android, high-resolution launcher art, and Play Console financial declaration/status remain to be verified.
- No public release, store submission, or spending authorized or performed by this audit. Native APK build result is tracked separately; do not claim success until signature and package/version verified.
