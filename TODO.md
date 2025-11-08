# TODO: Add Genre Tabs with Labels on Home Page

- [x] Update index.html: Add a <nav class="genre-tabs"> above the genre sections with 4 <button class="tab active"> elements labeled "Action", "Comedy", "Horror", "Sci-Fi" (first active). Add class="genre-section" to each genre section for targeting.
- [x] Update script.js: Select all .tab and .genre-section elements. Add event listeners to tabs: on click, remove active from all tabs/sections, add active to clicked tab and corresponding section (e.g., show only that genre). Integrate with existing showSection for search/details (hide tabs/sections when switching away from home).
- [x] Update style.css: Style .genre-tabs as horizontal flex, centered; .tab { padding:10px 20px; border:none; background:#ccc; cursor:pointer; } .tab.active { background:var(--primary-color); color:white; }. Position in main or header.
- [x] Test: Run server, verify tabs switch sections (only one visible at a time), movies load per genre, labels clear, search/details flow intact, text colors black.
