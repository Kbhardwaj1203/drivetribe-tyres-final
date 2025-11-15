# DriveTribe Tyres Repository Notes

## Tech Stack
- **Frontend**: Static HTML pages styled with custom CSS (`css/styles.css`) and JavaScript (`js/main.js`).
- **UI Components**: Multiple standalone HTML pages for different tyre categories and bike brands.
- **Tooling**: `live-server` for local development convenience via npm scripts.

## Project Layout Highlights
- **Root HTML Pages**: Category/product pages (e.g., `product.html`, `contact.html`, brand-specific pages like `aprilia.html`).
- **Assets**: Static images in `images/`, fonts in `fonts/`.
- **Admin**: Admin panel layout located in `admin/adminpanel.html` with styles in `admin/adminpanel.css`.
- **Scripts**: Shared site behavior in `js/main.js`.
- **Backend Placeholder**: `backend/` directory exists but needs inspection/implementation for APIs.

## Development Tips
1. **Serving Locally**: Run `npm install` and then `npm run start` (or `npm run dev`) to serve the site on `http://localhost:3000`.
2. **Static Site**: Most pages are static; dynamic functionality requires integrating a backend (e.g., Express.js) and fetching data via API.
3. **Styling**: Primary global styles in `css/styles.css`; admin panel styled separately.

## Known Gaps / TODOs
- No current backend implementation for products/contact data; needs Express.js API and database integration.
- Product listings are hardcoded in `product.html` requiring conversion to dynamic fetch.
- Contact form submission presently static; requires backend route to store and expose submissions for admin.

## Testing & Deployment
- Currently no automated tests included.
- Deployment target unknown; repository contains `.netlify` directory suggesting Netlify deployment.

Update this file whenever you uncover additional project structure details or setup notes.