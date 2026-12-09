/**
 * Site-level configuration that is not book content.
 *
 * The feedback form posts to Web3Forms, a hosted form endpoint. Nothing is
 * stored on this site, and no backend is required. Fill in the two keys below
 * to switch the form from preview mode to a live, delivering form.
 *
 * Web3Forms:  https://web3forms.com  → create a form → copy the access key.
 * Turnstile:  https://dash.cloudflare.com → Turnstile → add this site → copy
 *             the site key. Leave it empty to run without the human check.
 */
export const siteConfig = {
  feedback: {
    /** e.g. "a1b2c3d4-0000-1111-2222-333344445555". Empty starts preview mode. */
    accessKey: 'd0fec1ce-ff4a-473c-93e5-1b4cd15ae6d8',
    /** Cloudflare Turnstile site key. Empty skips the human check. */
    turnstileSiteKey: '',
    /** Subject line of the email the site owner receives. */
    subject: 'The Thinking Lab — reader feedback',
  },
} as const;
