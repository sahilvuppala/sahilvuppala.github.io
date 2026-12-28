# Sahil Vuppala · Engineering portfolio

[View the portfolio](https://sahilvuppala.github.io/) · Static HTML, CSS and JavaScript. No build step, API keys, analytics, external fonts or backend.

## Changelog

### V1.1

- Section headings draw a short dimension line and cards ease into view once. The arm settles over 620 ms on a fresh visit without a fragment. Focusing or pressing a control ends the intro immediately. Reduced motion skips these effects and smooth scrolling.
- Improved keyboard focus, touch targets and tablet card alignment. Grid and list both follow the same order — face tracker, 6-DOF arm, line follower, Breachline and Manipulator Lab.
- Updated the [face tracker account](https://github.com/sahilvuppala/opencv-pan-tilt-face-tracker) to credit Owen O’Brien’s original design and code and report horizontal tracking at the expo. Separated hands-on tools, current learning and technologies in AI-assisted projects.

## Run locally

From the repository root, use any static web server. For example, with Python 3 installed, run `python -m http.server 8000 --bind 127.0.0.1` and open [localhost:8000](http://localhost:8000/). Use HTTP so the browser can load the SVG icon sprite.

## Update the site

- Edit the text and links in `index.html`. In `#cards`, each project is one article. Duplicate a standard article for a new project and update its number, category, image, summary, tags, notes and links. Update the count in the section heading. Keep results and credits consistent with the linked repository.
- Update the hands-on and learning lists independently. Keep technologies used in AI-assisted projects in the separate project description. Add verified certifications as a list under education in `#about`. When a public résumé is available, place it in `assets/` and add an anchor with the `btn` class inside the hero actions.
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
- [Lab screenshot](https://github.com/sahilvuppala/manipulator-lab/blob/main/docs/lab.png) converted to WebP and [arm wiring diagram](https://github.com/sahilvuppala/6dof-potentiometer-robotic-arm/blob/main/docs/wiring_diagram.svg) from Sahil’s project documentation. The other project images and hero are original illustrative SVGs. GitHub and LinkedIn marks identify links to their respective services.
- [Space Grotesk](assets/fonts/space-grotesk-LICENSE.txt) and [Inter](assets/fonts/inter-LICENSE.txt) Latin variable fonts from Fontsource under the SIL Open Font License 1.1.
