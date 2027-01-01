# Atlas biblique

Atlas biblique interactif en français : le texte à côté de la carte, 36 parcours, 15 époques, 183 fiches de lieux, 61 objets archéologiques, 13 versions, récits parallèles et concordances en français, hébreu et grec.

Le site est fait de fichiers statiques : ni serveur particulier, ni base de données. Il doit être servi par un hébergeur web. Ouvrir `index.html` directement depuis le disque ne suffit pas.

## Sources et licences

- **Textes bibliques** : domaine public. Louis Segond 1910 (dépôt midvash/bible-data), autres versions (dépôt scrollmapper/bible_databases). La Berean Standard Bible est dans le domaine public depuis le 30 avril 2023.
- **Sainte Bible néo-Crampon Libre** (`data/ncl-*.json`) : © 2022 Fraternité de Tibériade, eBible.org (https://ebible.org/francl/), CC BY-SA 4.0. Texte adapté : versets renumérotés sur la Segond, guillemets et apostrophes simplifiés, titres et notes de l'éditeur retirés. Ces fichiers restent sous la même licence.
- **Mots grecs et hébreux** : STEPBible.org, CC BY 4.0.
- **Numéros Strong de la Segond 1910** (`data/sg1910-ns/`) : © Concordances et Traductions de la Bible (https://concordance.bible/), CC BY-NC-ND 4.0. Fichiers d'origine, à ne pas modifier. Pas d'usage commercial.
- **Dictionnaire de Strong** : Open Scriptures, CC BY-SA.
- **Septante grecque** (`data/sept-*.json`) : édition de Swete, projet First1KGreek, copie nathans/lxx-swete, CC BY-SA 4.0. Ces fichiers dérivés gardent la même licence. Mots rattachés aux numéros de Strong grâce aux lemmes de l'Open Scriptures Septuagint Project, CC BY 4.0.
- **Lieux, étendue des régions, références croisées** : OpenBible.info, CC BY 4.0.
- **Pays actuels, côtes et fleuves** : Natural Earth, domaine public.
- **Relief** : Mapzen Terrain Tiles (SRTM, GMTED2010, ETOPO1).
- **Rivières et lacs aux zooms 10 à 12** (`img/f/`) : © contributeurs OpenStreetMap, ODbL, d'après Overture Maps. Images dessinées par un programme propre à l'atlas à partir du relief à 30 m environ.
- **Chemins supposés** (`data/chemins-3.json`, `img/cf.png`, `img/cg.png`) : calculés pour cet atlas par `chemins.js`, d'après le relief et les routes antiques de l'Ancient World Mapping Center (AWMC, d'après le Barrington Atlas). Ces trois fichiers sont une base dérivée, sous licence ODbL 1.0.
- **Images satellite** : contient des données Copernicus Sentinel-2 modifiées.
- **Photos** : Wikimedia Commons. L'auteur et la licence sont indiqués sous chaque photo, y compris celles des objets archéologiques. La plupart des images ont été recadrées.
- **Lettre de Lakis** (`img/o-lettres.webp`, `img/o5.webp`) : © The Trustees of the British Museum, CC BY-NC-SA 4.0. Pas d'usage commercial.
- **Modèles en 3D** (dossier `3d/`) : construits pour cet atlas d'après les mesures du texte biblique. Chaque modèle indique ce qui vient du texte et ce qui est supposé. Les formes sculptées (`3d/m/`) existent en trois niveaux de détail et les images de matières (`3d/t/`) en trois tailles, choisis selon l'appareil. Les programmes qui les fabriquent sont dans `3d/fabrique/` ; `node 3d/fabrique/versions.mjs` est à lancer avant chaque publication.
- **Matières, ciels et objets numérisés du mode 3D** : Poly Haven et ambientCG, domaine public (CC0).
- **Corps des personnages du mode 3D** : forme humaine de MakeHuman (makehumancommunity/mpfb2), domaine public (CC0) ; habits, peau et barbes calculés pour cet atlas.
- **three.js** : MIT (`lib/three/`, version 0.187 réduite aux parties utilisées).
- **Leaflet** : BSD 2 clauses. **Polices Alegreya, Alegreya Sans et Noto Serif Hebrew** : SIL Open Font License.

Les limites des royaumes, tribus et empires sont des tracés simplifiés dessinés pour cet atlas. Les données issues de ces sources gardent leur propre licence.
