# Games

A collection of standalone browser games.

**[Download the collection](https://github.com/ian-j-stewart/games/archive/refs/heads/main.zip)**, extract the ZIP, then open **index.html** in a browser. No build, server, sign-in or internet connection is needed. GitHub's file viewer shows HTML source instead of running games.

## Library

### [Missile Defence](./missile-defence/)

A three-wave missile defence strategy game. Play either side and compare budgets across three scenarios. Interceptors launch from two land bases on the globe, Fort Greely in Alaska and Vandenberg in California. The [base locations](https://missilethreat.csis.org/system/gmd/) are approximate. The batteries, ranges, flight paths, costs and probabilities are fictional. The globe uses simplified [Natural Earth](https://www.naturalearthdata.com/) land outlines (public domain).

Open `missile-defence/index.html` directly to skip the library.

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

### [Strategic Autonomy](./strategic-autonomy/)

Lead the European Commission through 28 half-year turns. Negotiate national contributions, review exports and research ties, and invest in 12 sectors. Compare the cost of resisting US and Chinese pressure at the start and end of the campaign. Future events, economic outcomes and national positions are fictional.

Open `strategic-autonomy/index.html` and choose a response to the ASML dilemma. Use **Council** to seek Dutch support and **Investments** to fund projects before selecting **End turn**. Play works offline. Use the menu for JSON saves and **Record** for a classroom CSV. [Game and model notes](./strategic-autonomy/README.md).

### [Silent Tide](./silent-tide/)

Command a submarine in the Strait of Gibraltar. Intercept a carrier group in Operation Narrows or hunt a rival submarine in Silent Rival. Compare sonar signatures, plot a course with depth changes and use the periscope to watch for surface traffic.

Open `silent-tide/index.html` and choose a patrol from the **Mission** menu. Select **Sonar** to start listening. Press **Space** to pause or **?** for the captain’s guide. The game uses [NOAA ETOPO 2022](https://doi.org/10.25921/fd45-gt74) bathymetry. Missions, acoustic profiles and weapon behavior are fictional.

## Adding another game

Create a lowercase folder with an `index.html` and its local assets. Add a relative link and description to the root `index.html` and this list. Keep paths relative so the same files work from a downloaded folder or a static site hosted under a subpath.
