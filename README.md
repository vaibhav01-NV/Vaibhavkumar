# Vaibhav Kumar — AI & ML Portfolio + ATS Resume

A cinematic black, green, and white portfolio website and matching one-page ATS-friendly resume configured for GitHub Pages (`https://vaibhav01-nv.github.io/Vaibhavkumar/`).

## Files

- `index.html`, `styles.css`, `scene.js` — Cinematic portfolio webpage with a skippable opening human-and-robot animation and a low-contrast ambient background (respects `prefers-reduced-motion`).
- `resume.html` & `resume.css` — Editable single-page ATS-friendly resume source.
- `assets/Vaibhav_Kumar_Resume.pdf` — Compiled one-page PDF resume linked directly from the portfolio.

## Before You Publish

1. Double-check your Child Help Foundation internship dates (`June 2025 – July 2025`) in `index.html` and `resume.html` against your certificate.
2. If you edit `resume.html`, re-export `assets/Vaibhav_Kumar_Resume.pdf`:
   - **Option A (Browser):** Open `resume.html` in Google Chrome, click **Print / Save PDF** (disable "Headers and footers" in Print settings), and save over `assets/Vaibhav_Kumar_Resume.pdf`.
   - **Option B (macOS Terminal):**
     ```bash
     "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
       --headless --disable-gpu --no-pdf-header-footer \
       --print-to-pdf="assets/Vaibhav_Kumar_Resume.pdf" \
       "file://$(pwd)/resume.html"
     ```

## Deploy Live on GitHub Pages

1. Push the contents of this `portfolio/` folder to `https://github.com/vaibhav01-NV/Vaibhavkumar`:
   ```bash
   git init
   git add .
   git commit -m "Update portfolio with cinematic scene and GitHub Pages links"
   git branch -M main
   git remote add origin https://github.com/vaibhav01-NV/Vaibhavkumar.git
   git push -u origin main
   ```
2. On GitHub, open **Settings → Pages**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` / `/ (root)` → click **Save**.
3. Your site will go live at `https://vaibhav01-nv.github.io/Vaibhavkumar/`.
