# Games

A collection of standalone browser games.

**[Download the collection](https://github.com/ian-j-stewart/games/archive/refs/heads/main.zip)**, extract the ZIP, then open **index.html** in a browser. No build, server, sign-in or internet connection is needed. GitHub's file viewer shows HTML source instead of running games.

## Library

### [Polaris](./polaris/)

A three-wave missile defense strategy game. Play either side, manage a fictional network, and compare illustrative procurement budgets across three scenarios. The board and probabilities are invented for play. This is a recovered edition reconstructed from the earlier game code.

Open `polaris/index.html` directly to skip the library.

### [Last Resort](./last-resort/)

Play the British Prime Minister during a fictional nuclear crisis in Europe. Each decision has a 60-second deadline. News, intelligence updates and shorter requests arrive while you deliberate. A session lasts 7–8 minutes and the clock keeps running while you are away.

Open `last-resort/index.html` directly to skip the library.

### [Eastern Flank](./eastern-flank/)

Lead European NATO or Russia through a fictional crisis that begins with a drone crossing into Finnish airspace. Track moving formations, assess conflicting reports and manage overlapping deadlines. Play against the computer or pass the device to a second commander for nuclear consultations. Military sites, units and outcomes are fictional.

Open `eastern-flank/index.html` and press **Start**. Use the side menu to change the Ukraine scenario or enable shared-device consultations.

### [European Watch](./european-watch/)

Manage UK and allied procurement from 2027 to 2045. Choose among 35 programmes, assign fighters and compare coverage of nine missions with and without US forces. The game draws on published NATO spending estimates and selected fleet inventories. Costs, readiness, future deliveries and mission scores are simulation assumptions.

Open `european-watch/index.html` and select **Review F-35s** to try your first order. Use **Scenario settings** to change Russian activity and US participation. The game runs offline. Evidence links require a connection.

### [Watchfloor](./watchfloor/)

Run an export control desk for five eight-minute shifts. Review 100 applications, delegate routine files and respond to 30 timed customs and intelligence alerts. Choose which of 20 additional consignments to inspect. New evidence can reopen a signed decision. The applicants, orders and incidents are fictional.

Open `watchfloor/index.html` and select **Start shift**. Press **Space** to pause or resume. Use the book icon to consult the handbook and **Activity log** to export a CSV for discussion. Only the external reference links need an internet connection.

### [Pacific Pressure](./pacific-pressure/)

Lead the United States or China through a fictional 2027 trade war. Balance domestic support, chip controls, tariffs and critical mineral supplies as the other government responds. The briefing links to historical research. The economic scores are simulation assumptions.

Open `pacific-pressure/index.html` and use the country selector to switch sides. Each campaign starts with zero political capital. Choose **Secure backing** to earn your first points or wait for the first review. Play works offline. Opening external sources requires an internet connection.

### [Safeguards](./safeguards/)

Serve as IAEA Director General for 16 quarters. Allocate a limited budget, respond to diplomatic pressure and assess the correctness and completeness of declarations from 12 fictional states. The final report compares your conclusions with the hidden record. The scenarios, resource values and evidence thresholds are fictional.

Open `safeguards/index.html` directly to skip the library. Use **?** for the handbook or **Settings → New campaign** to choose a scenario.

## Adding another game

Create a lowercase folder with an `index.html` and its local assets. Add a relative link and description to the root `index.html` and this list. Keep paths relative so the same files work from a downloaded folder or a static site hosted under a subpath.
