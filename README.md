# Vaibhav Kumar — AI & ML Portfolio + ATS Resume

A lightweight, pure HTML & CSS portfolio website and matching one-page ATS-friendly resume built for GitHub Pages (`https://yourusername.github.io/portfolio`).

## Files

- `index.html` & `styles.css` — Dark AI/ML Lab themed portfolio webpage (pure HTML/CSS, zero frameworks).
- `resume.html` & `resume.css` — Editable single-page ATS-friendly resume source.
- `assets/Vaibhav_Kumar_Resume.pdf` — Compiled one-page PDF resume linked directly from the portfolio.

## Before You Publish (Checklist)

1. **Update placeholder links** in `index.html` and `resume.html`:
   - Replace `yourusername` with your actual GitHub username (including your project repo URLs `ai-resume-analyzer` and `food-rescue-optimizer` if their repo names differ).
   - Double-check your Child Help Foundation internship dates (`June 2025 – July 2025`) against your certificate.
2. **Re-export the PDF resume** after editing `resume.html`:
   - **Option A (Browser):** Open `resume.html` in Google Chrome, click **Print / Save PDF** (disable "Headers and footers" in Print settings), and save over `assets/Vaibhav_Kumar_Resume.pdf`.
   - **Option B (macOS Terminal):**
     ```bash
     "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
       --headless --disable-gpu --no-pdf-header-footer \
       --print-to-pdf="assets/Vaibhav_Kumar_Resume.pdf" \
       "file://$(pwd)/resume.html"
     ```

## Deploy Live on GitHub Pages

1. Create a new public GitHub repository named `portfolio`.
2. From inside this `portfolio/` folder, initialize and push:
   ```bash
   git init
   git add .
   git commit -m "Initial AI/ML portfolio and ATS resume"
   git branch -M main
   git remote add origin https://github.com/yourusername/portfolio.git
   git push -u origin main
   ```
3. On GitHub, open **Settings → Pages**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` / `/ (root)` → click **Save**.
4. Your site will go live at `https://yourusername.github.io/portfolio/`.




Website deployment test
