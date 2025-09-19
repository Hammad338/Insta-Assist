# TODO: Fix KYC Status Update in HelperFormScreen

## Completed Changes
- [x] Updated `src/lib/didit.ts` to accept an `onVerified` callback and call it after WebBrowser dismissal.
- [x] Updated `src/components/DiditVerifyCard.tsx` to pass the `onVerified` callback to `startDiditSession`.
- [x] Verified `src/screens/HelperFormScreen.tsx` already passes `refreshKyc` as `onVerified` to `DiditVerifyCard`.
- [x] Updated `src/screens/HelperFormScreen.tsx` to add polling in `refreshKyc` with retries and delay.
- [x] Updated `supabase/functions/didit-create-session/index.ts` to get workflow_id from DIDIT_WORKFLOW_ID environment variable instead of request body.
- [x] Updated `supabase/functions/didit-create-session/index.ts` to include callback URL for webhook.
- [x] Updated `src/screens/HelperFormScreen.tsx` to enable submit button at all times (removed KYC verification requirement).

## Summary of Fix
The verification button now properly opens the Didit website for user verification. The submit button is enabled at all times as long as the form fields are filled and the acknowledgment is checked, regardless of KYC status. The verification process updates the user's KYC status via webhook after completion.

## Testing Steps
- [ ] Set the DIDIT_WORKFLOW_ID environment variable in Supabase.
- [ ] Test the verification flow: Click verification, complete in browser, return to app.
- [ ] Check if status changes to "Verified" and submit button enables.
- [ ] If not, check console for errors and verify webhook is updating the database.

## Potential Improvements
- Add better user feedback during verification (e.g., "Verifying..." status).
- Add logging to webhook for debugging.
