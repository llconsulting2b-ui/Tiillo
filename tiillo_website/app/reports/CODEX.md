# E2E Full Flow Report

- **Test suite**: `pnpm test:e2e`
- **Scenario**: création établissement Ristorante Balagna → hébergements T1/T2 → offre « Chef de rang » → candidat « Jean Testeur » → candidature envoyée.
- **Result**: ✅ Passed (chromium)
- **Duration**: ~3 s
- **Notable data**: suffixed unique emails to avoid collisions. Application visible côté établissement via `/api/job-applications`.
