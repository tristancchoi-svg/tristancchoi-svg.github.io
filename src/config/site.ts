/**
 * The one file to edit for personal details.
 *
 * Every optional field below hides its UI when it is an empty string.
 * Fill one in, push, and the link appears on the next deploy.
 */

/** GitHub username. Also drives the site URL until `customDomain` is set. */
export const GITHUB_USER = 'tristancchoi-svg';

/** Set to e.g. 'tristanchoi.com' after adding DNS (see README.md). Empty = GitHub Pages URL. */
export const customDomain = '';

export const SITE_URL = customDomain ? `https://${customDomain}` : `https://${GITHUB_USER}.github.io`;

interface Site {
  name: string;
  tagline: string;
  description: string;
  githubUrl: string;
  email: string;
  linkedinUrl: string;
  goldfishUrl: string;
}

export const site: Site = {
  name: 'Tristan Choi',
  tagline: 'Physics · Swarthmore\u00a0College\u00a0\'29',
  description:
    'Tristan Choi: physics student at Swarthmore College (Honors Astrophysics, Class of 2029). Nuclear physics research, dark-sky preservation, and Goldfish.',
  githubUrl: `https://github.com/${GITHUB_USER}`,

  // ---- Optional. Leave '' to hide. ----
  /** e.g. 'tristan@example.org' (plain address, no mailto:) */
  email: '',
  /** Full URL, e.g. 'https://www.linkedin.com/in/your-handle/' */
  linkedinUrl: '',
  /** Goldfish website or App Store URL */
  goldfishUrl: '',
  // The CV link appears when `public/cv.pdf` exists. Nothing to set here.
  // A headshot appears on About when `src/assets/headshot.jpg` exists.
};
