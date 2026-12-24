MAO LAB • MIGRATION

Extract all files into a new folder named Mao-Lab-Migration. Open index.html
in a browser. This folder always opens the Migration design. Keep the HTML,
scripts, styles and assets together. Upload the contents as one website.
The search and photos work offline. External papers require internet access.

Editing this copy
* The latest Scholar entries are in scholar.js. Keep your own publications in
  papers.js. Copy an existing record, remove its id and supply the title, year,
  journal, authors, and DOI. A DOI looks like 10.1016/j.cell.2008.12.044.
  New papers appear automatically on a successful Scholar refresh. A hand-added
  paper with the same title will be merged with its Scholar entry.
* Edit index.html for the introduction, news highlights, team and contact.
  The five research features are in lab.js. Edit research.html, people.html,
  gallery.html, resources.html, news.html and publications.html for the archives.
  Put images in assets. The gallery uses separate preview and full images.
* The Scholar count includes everything on the public profile. Corrections,
  chapters and preprints may be included. Editing the local list does not
  change any Scholar metrics.

Publishing for free on GitHub Pages
Create a public repository for this site alone. Upload the contents of the
extracted folder at its root, including the hidden .github/workflows folder.
Set Settings > Pages > Source to GitHub Actions. Enable Actions and permit
workflow writes to the repository. Run Refresh Scholar profile once from
Actions and check that both jobs succeed. It checks Scholar daily at 12:17 UTC
and publishes the site. For content changes run it again. If Scholar blocks
an update, GitHub keeps the previous deployment. GitHub may disable a schedule
for an inactive repository. Re-enable it under Actions if needed.

For local updates, install Python 3, curl and lxml (python -m pip install lxml).
From this folder, run python update_scholar.py --standalone. The portable site
does not contain private review credentials or an online write endpoint.
