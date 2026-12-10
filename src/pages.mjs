// Legal and about pages. Plain statements only; no cookies or third-party requests are used today.
export const pages = (site) => [
  ['about', 'About', `<p>${site.name} publishes original recipes written by us. Each one lists ingredients and a step-by-step method.</p>
<h2>How the site is funded</h2><p>${site.funding}</p>`],
  ['privacy', 'Privacy', `<p>This site does not collect personal data, run analytics or load third-party resources at present.</p>
<p>If we add an email list or advertising, this page will name the provider, what is stored and how to opt out before it goes live.</p>`],
  ['cookies', 'Cookies', `<p>This site sets no cookies and uses no local storage. If that changes (for example when advertising is approved) we will ask for your consent first, with equal-weight Accept and Reject buttons, and ad slots will stay empty until you agree.</p>`],
  ['contact', 'Contact', `<p>We do not publish a public email address yet. Please check back soon.</p>`],
];
