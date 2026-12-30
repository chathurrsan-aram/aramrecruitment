# The Aram Initiative

[aram.org.uk](https://www.aram.org.uk) runs on Next.js with the App Router, React, Motion and CSS modules. Vercel builds the default branch for production and creates a preview for each pull request.

## Develop and verify

Use Node.js 22 or later and npm. Install the locked dependencies and start the site locally.

```sh
npm ci
npm run dev
```

Check the production build before opening a pull request.

```sh
npm run lint
node --test tests/*.test.mjs
npm run build
npm start
```

- Test desktop, tablet, a narrow phone and landscape. Check menus and dialogs with the keyboard, map and partner deep links, filter resets, report downloads and both motion preferences.
- Check the original home film on a wide screen and the portrait edit on a phone. Play, pause, scroll away and return. A deliberate pause should stick.
- Use synthetic data and a mocked response to exercise applications. A real submission can replace a volunteer’s previous application.
- Keep the members area closed. Every path below `/members` shows Coming Soon, old `/p1` URLs redirect there, and `/api/members/*` returns 404. Next excludes the underscored folders that hold the former implementation. Keep those folders private. No database configuration is needed for the public site.
- The Ideas Hub has a browser-side gate. It is unsuitable for private information.

## Comparing designs

The standard public view opens on full-width films and photographs. Add `?design=v1` or `?design=v2` to a public page to compare the two layouts. V2 has shorter openings, a split view and tighter spacing. The buttons in the header remember the choice in the current tab. Close the comparison to return to the standard view. Vercel previews show these buttons by default.

## Editing the site

The route files and page-specific styles are in `src/app`. Use the shared layout widths, spacing, type scale and colours in `src/app/globals.css`. The local DM Sans and Noto Sans Tamil font files and licences are in `public/fonts`. Keep Tamil passages marked with `lang="ta"`.

| Change | Files |
| --- | --- |
| Navigation, social links and page metadata | `src/lib/site.js`, `src/app/sitemap.js` |
| Trip route and archive | `src/app/trip/Journey.jsx`, `src/app/trip/TripHistory.jsx` |
| Opening film, field album and transitions | `src/components/site`, `public/field` |
| Project pages and trip activities | `src/data/initiatives.js`, `src/data/tripActivities.js` |
| Homepage locations and field notes | `src/data/places.js`, `src/data/insights.js`, `src/components/site/Places.jsx` |
| Films, lessons and reading | `src/app/learn/page.jsx` |
| District map and research | `src/components/atlas`, `src/data/districtProjects.js`, `public/geo` |
| Partners and community events | `src/data/partners.js`, `src/data/community.js` |
| Publications and original download paths | `src/data/publications.js`, `src/app/reports/Archive.jsx` |
| Volunteer roles, questions and forms | `src/data/roles.js`, `src/components/join` |

Keep published IDs stable so saved links and application field names continue to work. Provide a poster, a description and a pause control with looping footage. Check the crop at both orientations. Only publish media cleared for the public website. The archive uses public editions of older reports. Check replacement files page by page for personal information, including images and embedded attachments.

Place names on the homepage refer to towns in the trip reports and field notes. They are distinct from the 25 administrative districts in Research. Town coordinates are rounded from [GeoNames](https://www.geonames.org/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The trip diagram traces the main stops. Some groups travelled separately. The existing [GADM](https://gadm.org/) district geometry supplies the map outlines.

## Volunteer applications

The server uses `ARAM_RECRUITMENT_WEB_APP` for the website’s private recruitment spreadsheet. The original Vite web app stopped responding. No data is sent to that deployment. The destination tab is `26-27 Recruitment`. Supply it when building and serving the deployment. Without a valid endpoint, the page prepares an application for email. Keep local values in `.env.local` and never put secrets in public variables.

The form posts to `/join/apply`. The route checks the selected roles and answers against the catalogue and sends the existing JSON fields to Apps Script. It confirms a save only when the script returns `success: true`. A timeout may occur after a save, so there is no automatic retry. The spreadsheet integration is in `google-apps-script.js`.

## Regenerating the volunteer guide

The PDF and its cover are committed public assets. Their generator is a separate editorial tool and is not part of the Next.js build. After editing roles or questions, use Python 3.11 or later in a virtual environment outside the repository.

```sh
python3 -m venv ../aram-guide
../aram-guide/bin/python -m pip install -r scripts/guide-requirements.txt
PYTHON=../aram-guide/bin/python node generate-roles-pdf.js
```

The generator reads the website’s catalogue and local fonts. It checks internal links, bookmarks and page count. If the number of roles changes, update the page-count checks and archive details. Review `public/aram-roles-2026-2027.pdf` and `public/field/roles.webp` together before committing them.
