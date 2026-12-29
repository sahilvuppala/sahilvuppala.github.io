# Sahil Vuppala · Engineering portfolio

[View the portfolio](https://sahilvuppala.github.io/) · Static HTML, CSS and JavaScript. No build step, API keys, analytics, external fonts or backend.

## Changelog

### V2.1

- Preserves the single-page V2 lab, monogram, copy, project order and destinations. V2 is available at `0f8a7c5` (local branch `checkpoint-v2`). MathWorks credentials remain deferred to V2.2. Separate pages and case studies remain deferred to V3.
- Reuses the shaded elbow rim, skips unchanged upper-arm geometry and batches section tracking once per animation frame. Project images decode asynchronously.
- Uses the available CSS width. Below 660 px the hero and projects stack. From 660 px the introduction and arm share a row. The arm panel uses its own width to wrap labels and stack the narrowest controls. No resize handler reinitializes the simulation.
- Adds named build-note disclosures, focusable section destinations, stronger slider contrast, 44 px slider and view controls, forced-color styles and responsive menu focus handling.
- FontTools reduced the local WOFF2 pair from 74,008 to 41,392 bytes. Inter covers weights 400–700 and Space Grotesk 500–700. The subsets retain basic Latin, Latin-1 and selected punctuation and symbols. For broader language support, start with the original files in the V2 commit and update both the font URLs and heading preload together.

#### Local validation

Median of seven fresh Chrome 159 contexts per version and size, alternating order, with the V2 commit and V2.1 served from memory over loopback. No network or CPU throttling. Sizes are rounded decoded resource bodies including the document, sampled 850 ms after font readiness. The elbow test times 408 synchronous 3D slider updates after 80 warmups. It measures script and DOM work, excluding frame painting.

| Viewport | Version | Load event | First contentful paint | Resources | Layout shift | Elbow test |
|---|---|---:|---:|---:|---:|---:|
| 1440 × 900 | V2 | 84 ms | 88 ms | 158 KiB | 0.0001 | 20.6 ms |
| 1440 × 900 | V2.1 | 70 ms | 84 ms | 128 KiB | 0.0001 | 8.8 ms |
| 390 × 844 | V2 | 81 ms | 84 ms | 146 KiB | 0 | 20.1 ms |
| 390 × 844 | V2.1 | 70 ms | 80 ms | 116 KiB | 0 | 8.9 ms |

These timings describe local testing only. Small paint differences can vary between runs. A trial preloading both fonts increased median first paint by 8 ms on both sizes, so only Space Grotesk is preloaded.

- Checked grid and list with notes open at 30 widths from 280 to 1920 px. Tested a continuous resize sequence including 320 × 830, 768 × 884, 884 × 768 and 853 × 344 with XY selected and the elbow focused. Angles, endpoint and keyboard control persisted.
- Checked 64 poses per view against forward kinematics and SVG bounds. Tested reset, intro interruption, reduced motion, keyboard navigation, touch emulation, short landscape menus, disabled JavaScript and mocked clipboard success and denial.
- axe-core reported no violations in the tested WCAG A/AA rules at 1440 and 390 px. This is a limited automated check. Physical phones, hinge occlusion, hardware folding, assistive technologies and other browser engines remain untested.
- All local asset links, repositories, demos and credit pages responded successfully. LinkedIn returned HTTP 999 to automated requests. Its URL and the mail links match V2. No email was sent.

### V2

- Adopted the dark research lab design with cyan accents, illustrated project cards and a responsive Engineering Journey. The original wiring diagram and software screenshots are accessible in Build notes.
- Added a projected 3D view and an XY schematic for the same two-link model. The panel shows L1 = 250 mm and L2 = 260 mm. Both views share the shoulder and elbow controls, endpoint coordinates and reset.
- Kept the five projects in portfolio order and the milestones in development order. The last V1.2 checkpoint is `ffe9e8b`.

### V1.2

- Replaced the header mark and favicon with an SVG monogram. The V uses two links and a pivot. The 1200 × 630 social preview pairs the same mark with the portfolio arm.
- Added [Engineering Journey](https://sahilvuppala.github.io/#journey) after the five projects. Each entry shows the year of development and links to the project repository.
- Featured the arm wiring schematic and Breachline lobby screenshot. Added the Manipulator Lab motion plots to Build notes. The tracker and line follower retain labelled concept illustrations.
- Added GitHub to Contact and a copy button with a live status message. If clipboard access fails, the address is selected for manual copying.
- Certifications remain unpublished pending public MathWorks verification links.

### V1.1

- Section headings draw a short dimension line and cards ease into view once. The arm settles over 620 ms on a fresh visit without a fragment. Focusing or pressing a control ends the intro immediately. Reduced motion skips these effects and smooth scrolling.
- Improved keyboard focus, touch targets and tablet card alignment. Grid and list both follow the same order — face tracker, 6-DOF arm, line follower, Breachline and Manipulator Lab.
- Updated the [face tracker account](https://github.com/sahilvuppala/opencv-pan-tilt-face-tracker) to credit Owen O’Brien’s original design and code and report horizontal tracking at the expo. Separated hands-on tools, current learning and technologies in AI-assisted projects.

## Run locally

From the repository root, use any static web server. For example, with Python 3 installed, run `python -m http.server 8000 --bind 127.0.0.1` and open [localhost:8000](http://localhost:8000/). Use HTTP so the browser can load the SVG icon sprite.

## Update the site

- Edit the text and links in `index.html`. In `#cards`, each project is one article. Duplicate a standard article for a new project and update its number, category, image, summary, tags, notes and links. Update the count in the section heading. Keep results and credits consistent with the linked repository.
- Update the hands-on and learning lists independently. Keep technologies used in AI-assisted projects in the separate project description. Add a Certifications section under education only after verifying the holder and course on each public MathWorks credential page. Link directly to the credential. When a public résumé is available, place it in `assets/` and add an anchor with the `btn` class inside the hero actions.
- Keep public contact information consistent in the header and contact section. Review the page title, description and 1200 × 630 social image if the introduction changes.
- `style.css` controls typography, layout and colours. `site.js` handles navigation, the grid/list switch and the arm. With scripts disabled, the initial SVG pose and all project notes remain accessible.

## Demo and checks

The arm illustrates planar forward kinematics with example lengths of 250 and 260 mm. The shoulder rotates from +X and the elbow is relative to the first link. X is the sum of each length times the cosine of its absolute angle. Y uses sine. SVG inverts Y.

Check keyboard navigation, mobile menu, both sliders, reset, project notes, both layouts, demo links and contact destinations before publishing. At 90° and −90° the tool should reach (260, 250) mm. Reset should return (360.6, 106.6) mm. If changing the geometry, update the initial SVG, its description and static coordinates too.

Test again with reduced motion and with JavaScript disabled. The static version shows the default arm, navigation, project grid and expandable notes. Check that moving a slider during the intro takes priority and that scrolling back never replays an entrance.

## Publish

GitHub Pages serves the root of `main` in `sahilvuppala/sahilvuppala.github.io`. Commit reviewed changes and push to `main`. Check the Pages deployment under Actions, then verify the live page. Keep `.nojekyll` and use relative asset paths. The project demos live in separate repositories.

## Sources and credits

- [Profile and tools](https://github.com/sahilvuppala) and the project repositories linked on the site.
- [Owen O’Brien](https://github.com/OwenTheGreenBean/Face-Tracking-Turret) designed the original face tracker and wrote its code. [OmArTronics](https://omartronics.com/product/6-dof-robotic-arm-diy-guide/) designed the desktop arm frame. No tracker code or frame files are redistributed here.
- [Lab screenshot](https://github.com/sahilvuppala/manipulator-lab/blob/main/docs/lab.png), [motion plots](https://github.com/sahilvuppala/manipulator-lab/blob/main/docs/plots.png) and [arm wiring diagram](https://github.com/sahilvuppala/6dof-potentiometer-robotic-arm/blob/main/docs/wiring_diagram.svg) come from Sahil’s project documentation. The lobby screenshot comes from the [running Breachline demo](https://sahilvuppala.github.io/breachline/). Screenshots are stored as WebP. The tracker, line follower and hero are original illustrative SVGs. GitHub and LinkedIn marks identify links to their respective services.
- [Space Grotesk](assets/fonts/space-grotesk-LICENSE.txt) and [Inter](assets/fonts/inter-LICENSE.txt) Latin variable fonts from Fontsource under the SIL Open Font License 1.1.
