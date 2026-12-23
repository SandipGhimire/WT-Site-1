# AI Usage Log (`AI_LOG.md`)

This log documents how AI was used during BIT60124 Assignment 1, in accordance with Section 5 of the assignment guidelines.

## 1. Key Prompts & What I Did With Each Answer

1. **Prompt:** *"Review my `style.css` layout and help polish the mobile-first styling, CSS variables, and media queries so the card grid and header stack cleanly at 360px and expand properly at 1280px."*  
   **What I did:** Applied the refined Flexbox/Grid breakpoints and spacing tokens, adjusted colour contrast for both light and dark modes, and tested the layout manually in browser DevTools across 360px and 1280px viewports.

2. **Prompt:** *"Help refine the event delegation handler for the school cards (`handleCardGridClick()`) and the `reduce()` logic in `renderSummary()` so saved favourites in `localStorage` and the average cost stats update cleanly when filters change."*  
   **What I did:** Updated those two functions in `script.js`, tested toggling favourites and changing search/filter/sort controls across page reloads, and verified the summary counts match my 15-school dataset.

## 2. Where AI Was Wrong or Unhelpful (and How I Found Out)

- **Manual GitHub Pages deployment & live verification:** AI could not enable GitHub Pages, push live builds, run real DNS lookups (`nslookup SandipGhimire.github.io`), or capture authentic browser screenshots. Deploying the repository, verifying HTTP cache behaviour (`first_load.png` and `cached.png` in `NETWORK.md`), and running the live Lighthouse audit (`lighthouse.png`) all had to be done manually in my own terminal and browser.
- **Local data collection & accuracy:** AI did not have reliable ward-level information for rural community schools along the Manthali – Khimti – Betali – Rasnalu – Thosebazar – Pharpu corridor in Ramechhap District and could easily hallucinate school names, ward numbers, or fee figures. I found this out when cross-checking suggestions against official records, so I manually collected and verified all 15 community school entries in `data.json` and documented their provenance in `sources.md`.

## 3. Feature Written / Customized Myself

- **Local Ramechhap School Dataset & Domain Adaptation:** I personally researched and structured all 15 community school records across Manthali, Likhu Tamakoshi, and Gokulganga (including distinguishing `feeNpr: 0` free tuition from `estAnnualFeeNpr` estimated annual costs, corridor route stops, and IEMIS 2081 notes) and customized the directory filters, cost comparison chart, and validation rules around these fields.
