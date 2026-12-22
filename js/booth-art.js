/* Written by build_booth_assets.py. Do not edit by hand. win = the photo window: left, top, right, bottom as a share of the frame. */
const BOOTH_FRAMES = [
 {
  "id": "house2",
  "name": "Shophouse",
  "src": "assets/booth/frame-house2.webp",
  "win": [
   0.0898,
   0.1459,
   0.9111,
   0.9119
  ],
  "srcL": "assets/booth/frame-house2-wide.webp",
  "winL": [
   0.1333,
   0.2454,
   0.8681,
   0.8657
  ],
  "src9": "assets/booth/frame-house2-tall.webp",
  "win9": [
   0.0889,
   0.1016,
   0.9111,
   0.9281
  ]
 },
 {
  "id": "tile",
  "name": "Tile",
  "src": "assets/booth/frame-tile.webp",
  "win": [
   0.1083,
   0.0852,
   0.8926,
   0.8615
  ],
  "srcL": "assets/booth/frame-tile-wide.webp",
  "winL": [
   0.1556,
   0.1722,
   0.8452,
   0.8287
  ],
  "src9": "assets/booth/frame-tile-tall.webp",
  "win9": [
   0.1435,
   0.0859,
   0.8565,
   0.8896
  ]
 },
 {
  "id": "garden",
  "name": "Blossom",
  "src": "assets/booth/frame-garden.webp",
  "win": [
   0.1454,
   0.1281,
   0.8556,
   0.8726
  ],
  "srcL": "assets/booth/frame-garden-wide.webp",
  "winL": [
   0.1052,
   0.1565,
   0.8956,
   0.8444
  ],
  "src9": "assets/booth/frame-garden-tall.webp",
  "win9": [
   0.1167,
   0.1411,
   0.8676,
   0.8599
  ]
 },
 {
  "id": "red",
  "name": "Red And Gold",
  "src": "assets/booth/frame-red.webp",
  "win": [
   0.1241,
   0.1059,
   0.8769,
   0.8956
  ],
  "srcL": "assets/booth/frame-red-wide.webp",
  "winL": [
   0.1415,
   0.1972,
   0.8593,
   0.8046
  ],
  "src9": "assets/booth/frame-red-tall.webp",
  "win9": [
   0.1241,
   0.0766,
   0.8769,
   0.924
  ]
 },
 {
  "id": "goat",
  "name": "Goat Year",
  "src": "assets/booth/frame-goat.webp",
  "win": [
   0.1361,
   0.1244,
   0.8657,
   0.8763
  ],
  "srcL": "assets/booth/frame-goat-wide.webp",
  "winL": [
   0.1178,
   0.1472,
   0.883,
   0.863
  ],
  "src9": "assets/booth/frame-goat-tall.webp",
  "win9": [
   0.1463,
   0.1208,
   0.8259,
   0.8797
  ]
 }
];
const BOOTH_STICKERS = [{"id": "oranges", "src": "assets/booth/st-oranges.webp", "ar": 1.489}, {"id": "red-packet", "src": "assets/booth/st-red-packet.webp", "ar": 0.729}, {"id": "lantern", "src": "assets/booth/st-lantern.webp", "ar": 0.688}, {"id": "firecrackers", "src": "assets/booth/st-firecrackers.webp", "ar": 0.419}, {"id": "tarts", "src": "assets/booth/st-tarts.webp", "ar": 1.453}, {"id": "cookie-jar", "src": "assets/booth/st-cookie-jar.webp", "ar": 0.762}, {"id": "blossom", "src": "assets/booth/st-blossom.webp", "ar": 0.833}, {"id": "ingot", "src": "assets/booth/st-ingot.webp", "ar": 1.4}, {"id": "kumquat", "src": "assets/booth/st-kumquat.webp", "ar": 0.61}, {"id": "lion", "src": "assets/booth/st-lion.webp", "ar": 0.924}, {"id": "goat", "src": "assets/booth/st-goat.webp", "ar": 0.874}, {"id": "drum", "src": "assets/booth/st-drum.webp", "ar": 0.91}, {"id": "fan", "src": "assets/booth/st-fan.webp", "ar": 1.474}, {"id": "teapot", "src": "assets/booth/st-teapot.webp", "ar": 1.364}, {"id": "pinwheel", "src": "assets/booth/st-pinwheel.webp", "ar": 0.674}, {"id": "hotpot", "src": "assets/booth/st-hotpot.webp", "ar": 0.981}, {"id": "snack-tray", "src": "assets/booth/st-snack-tray.webp", "ar": 0.967}, {"id": "kid-goat", "src": "assets/booth/st-kid-goat.webp", "ar": 0.75}, {"id": "koi", "src": "assets/booth/st-koi.webp", "ar": 0.99}, {"id": "pineapple", "src": "assets/booth/st-pineapple.webp", "ar": 0.54}, {"id": "coins", "src": "assets/booth/st-coins.webp", "ar": 0.9}, {"id": "peony", "src": "assets/booth/st-peony.webp", "ar": 1.111}, {"id": "orange-basket", "src": "assets/booth/st-orange-basket.webp", "ar": 0.983}, {"id": "fireworks", "src": "assets/booth/st-fireworks.webp", "ar": 1.019}, {"id": "egg-rolls", "src": "assets/booth/st-egg-rolls.webp", "ar": 0.793}, {"id": "yusheng", "src": "assets/booth/st-yusheng.webp", "ar": 1.014}, {"id": "blossom-heart", "src": "assets/booth/st-blossom-heart.webp", "ar": 1.123}];
const BOOTH_PAPERS = [{"id": "red", "name": "Red And Gold", "src": "assets/booth/paper-red.webp", "src916": "assets/booth/paper-red-916.webp", "src45": "assets/booth/paper-red-45.webp", "ink": "#E3372A"}, {"id": "blossom", "name": "Blossom", "src": "assets/booth/paper-blossom.webp", "src916": "assets/booth/paper-blossom-916.webp", "src45": "assets/booth/paper-blossom-45.webp", "ink": "#F2A6A0"}, {"id": "goat", "name": "Goat Year", "src": "assets/booth/paper-goat.webp", "src916": "assets/booth/paper-goat-916.webp", "src45": "assets/booth/paper-goat-45.webp", "ink": "#1E7C84"}, {"id": "tile", "name": "Tile", "src": "assets/booth/paper-tile.webp", "src916": "assets/booth/paper-tile-916.webp", "src45": "assets/booth/paper-tile-45.webp", "ink": "#BFE3D0"}];
