# FLEXA Technology — Interactive Presentation

A beautiful, modern, magazine-style interactive website for viewing the FLEXA Technology presentation. Features a full-page cover experience, single-page-at-a-time flipbook navigation, and PDF download. Hosted on GitHub Pages.

![Cover View](preview.png)

## User Experience Flow

1. **Landing Page** — Elegant branded intro with "Enter Presentation" button
2. **Cover View** — Page 1 shown full-screen with "Begin Reading" prompt
3. **Flipbook** — Pages 2–11 in single-page mode with smooth page-turn animation

## Live Demo

Visit: `https://YOUR_USERNAME.github.io/flexa-presentation/`

*(Replace `YOUR_USERNAME` with your actual GitHub username after publishing.)*

## How to Deploy on GitHub Pages

### Step 1: Create a new GitHub repository
1. Go to [github.com](https://github.com) and sign in
2. Click **New Repository**
3. Name it: `flexa-presentation` (or any name you prefer)
4. Make it **Public** (required for GitHub Pages)
5. Click **Create repository**

### Step 2: Upload these files
Upload the contents of the `website/` folder to your repository:

```
flexa-presentation/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
├── pages/
│   ├── page_001.jpg   (cover — shown in cover-view)
│   ├── page_002.jpg   (flipbook page 1)
│   ├── page_003.jpg   (flipbook page 2)
│   ├── ...
│   └── page_011.jpg   (flipbook page 10)
├── pages-thumb/
│   ├── page_001.jpg
│   ├── ...
│   └── page_011.jpg
├── flexa-technology.pdf   (original PDF for download)
├── preview.png
├── preview-flipbook.png
└── README.md
```

> **Tip:** You can drag-and-drop the files directly into GitHub's web interface, or use Git commands.

### Step 3: Enable GitHub Pages
1. In your repository, go to **Settings** → **Pages**
2. Under **Source**, select **Deploy from a branch**
3. Select the **main** branch and **/ (root)** folder
4. Click **Save**
5. Wait 1–2 minutes, then visit your site at:
   `https://YOUR_USERNAME.github.io/flexa-presentation/`

### Step 4: Custom domain (optional)
If you own a domain, add a `CNAME` file to your repository and configure DNS settings.

## Features

| Feature | Description |
|---------|-------------|
| **Cover View** | Page 1 shown full-screen with "Begin Reading" CTA |
| **Single-Page Mode** | One slide at a time — no double-page spreads |
| **Page-Turn Effect** | Real 3D magazine-style page flip with shadows |
| **Download PDF** | Download the original presentation PDF from header |
| **Keyboard Nav** | `→` / `←` arrows, `Space` to advance, `F` for fullscreen, `Esc` to close |
| **Touch/Swipe** | Swipe left/right on mobile devices |
| **Thumbnails** | Toggle thumbnail panel to jump to any page |
| **Fullscreen** | Immersive fullscreen viewing mode |
| **Progress Dots** | Visual page indicator at bottom |
| **Responsive** | Adapts to all screen sizes |
| **Loading Screen** | Elegant branded loader while images prepare |

## Navigation Shortcuts

| Key | Action |
|-----|--------|
| `→` or `Space` | Next page (or enter next view) |
| `←` | Previous page (or go back) |
| `Esc` | Close current view / close thumbnails |
| `F` | Toggle fullscreen |

## Customization

### Changing the title / branding
Edit `index.html`:
- Line 5: `<title>` tag
- Search for `FLEXA` and `Technology` to replace with your own text

### Changing colors
Edit `css/style.css`:
- `--accent: #d4a853;` — gold accent color
- `--bg: #0a0a0b;` — background color
- `--text: #f5f5f5;` — text color

### Using a different presentation
1. Export your PDF/PPT to individual page images (PNG or JPG, 1920×1080 recommended)
2. Compress them to ~1920px wide for web
3. Create thumbnail versions at ~400px wide
4. Replace the files in `pages/` and `pages-thumb/`
5. Update `TOTAL_PAGES` in `js/app.js`
6. Replace `flexa-technology.pdf` with your own PDF

### Adding more pages
1. Export additional pages as JPEGs (1920×1080 recommended)
2. Place them in `pages/` and `pages-thumb/`
3. Update `TOTAL_PAGES` in `js/app.js`

## Tech Stack

- **HTML5 + CSS3** — semantic markup, CSS custom properties, glassmorphism
- **Vanilla JavaScript** — no build tools, no frameworks
- **StPageFlip** — hardware-accelerated page-turn library (loaded from CDN)
- **Google Fonts** — Playfair Display + Inter
- **GitHub Pages** — free static hosting

## Performance

- HD images: ~2.5 MB total (11 pages)
- Thumbnails: ~150 KB total
- PDF: ~6.3 MB (optional, user-initiated download)
- CDN-hosted library (no npm install needed)
- Lazy loading on thumbnails
- No external dependencies beyond the CDN library

## License

This project is for personal/presentation use. The page-turn library is MIT licensed.
