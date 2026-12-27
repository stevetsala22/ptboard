# Scènes du style « Objets » (Studio vidéo)

Chaque scène = une photo produit réaliste (Higgsfield, modèle `nano_banana_2`, format 1:1) posée sur fond crème,
avec zoom lent et, pour les conseils numérotés, un gros chiffre 3D orange (`num_1.png` … `num_5.png`) qui rebondit.
Les scènes sont livrées au Studio comme des `schemas` du script (MP4 1080×1920, 30 i/s), sur le mot déclencheur.

## Prompt photo (à garder pour que toutes les vidéos se ressemblent)
`<objet décrit simplement>. Photorealistic studio product photograph of real objects, shot on a full-frame camera
with a 85mm lens, natural materials and true textures, soft diffused daylight from the left, realistic soft shadow on
the floor, placed on a seamless warm cream paper backdrop (#ECE8E1), centered, lots of empty space around, high detail,
editorial commercial photography, not a 3D render, not cartoon, no text, no logo`

Steve a refusé les objets style 3D/cartoon (« pas réalistes ») : toujours des photos réalistes.

## Fabrication
1. Photo 2048×2048 → `sc_<k>.png` 1080×1920 : photo redimensionnée à 1300, recadrée au centre, posée à y=620,
   le haut rempli avec la couleur moyenne du haut de la photo, raccord flouté.
2. `scene.html?k=<k>&n=<chiffre|null>` + `frames3.js` (Playwright, liste dans `scenes.json` : k, n, t, d) → images → MP4
   (`ffmpeg -framerate 30 -i fr/<k>/%04d.jpg -c:v libx264 -crf 17 -pix_fmt yuv420p`).
3. Durée conseillée : 3 à 3,5 s par scène. ~2 crédits par photo.
