#!/bin/sh
# Regenerates a scene's background (and its cut-outs) and copies them into the game.
#   ./build.sh <scene>           scenes: street, ticket-hall, hallway, living-room, kitchen, bedroom, exterior
#   ./build.sh exterior <photo>  the station exterior is built from a photo of the real station
#   ./build.sh icons             the HUD buttons' icons (evidence box, notepad and deductions board), the evidence box
#                                and the mouse cursors
#   ./build.sh body              the victim on the living room sofa, graded from PixelLab's sprite in sources/
#   ./build.sh soco              the SOCO's sprite sheet, from PixelLab's frames in sources/soco/
#   ./build.sh neighbour         the neighbour's sprite sheet (in the kitchen), from PixelLab's frames in sources/neighbour/
#   ./build.sh pedestrians       the people walking along the residential street under umbrellas, from PixelLab's walk
#                                frames in sources/pedestrians/<type>/ (body, coat and umbrella layers, tinted in the game)
#   ./build.sh eyes              Derek's and the constable's sprites with their eyes redrawn in Frank's pattern
#                                (from their sheets as drawn, in sources/eyes/)
#   ./build.sh portraits         the SOCO's and the neighbour's talking portraits, on the circle from Frank's and Derek's,
#                                a blink for Frank's angry one and the neighbour's drag on her cigarette
#   ./build.sh london            the splash screen: London at night from above, its drifting cloud, and the
#                                windows, warning lights and traffic the game animates over it
#   ./build.sh app-icons         the installed game's icons (Frank's portrait) and the favicon (his face from
#                                the sprite sheet), into public/
#   ./build.sh items             sprites for things Frank can carry (banana, beer, toy car, cassette, key, lighter,
#                                the pill bottle and the victim's work pass)
#                                and the newspaper on the platform's bench
#   ./build.sh laptop            the pictures on the victim's laptop's web pages: each article's photo, the forecast
#                                icons and the fake ads' pictures
# Working files (including the .full.png / .big.png previews) go in out/, which git ignores.
set -e
cd "$(dirname "$0")"
ROOT=../..
ASSETS=$ROOT/src/assets/images/backgrounds
OUT=out
PY=.venv/bin/python

if [ ! -x "$PY" ]; then
  echo "First run: setting up the Python environment in .venv"
  python3 -m venv .venv
  .venv/bin/pip install -q --disable-pip-version-check -r requirements.txt
fi
mkdir -p "$OUT"

case "$1" in
  street)
    # Its pavement comes from the daytime exterior as it was before db922cb
    git -C "$ROOT" show "db922cb^:src/assets/images/backgrounds/great-portland-street-exterior.png" > "$OUT/old-exterior.png"
    $PY -I residential-street.py "$OUT/old-exterior.png" "$ASSETS/great-portland-street-exterior.png" \
      "$OUT/street.png" "$OUT/lamps.png"
    cp "$OUT/street.png" "$ASSETS/residential-street.png"
    cp "$OUT/lamps.png" "$ASSETS/residential-street-lamps.png"
    ;;
  ticket-hall)
    mkdir -p "$OUT/ticket-hall-cuts"
    # prints the pillars' and the ticket gate sprite's positions for the scene's data, and checks Derek's height
    $PY -I great-portland-street-ticket-hall.py "$OUT/ticket-hall.png" "$OUT/ticket-hall-cuts" | tee "$OUT/ticket-hall-layout.json"
    cp "$OUT/ticket-hall.png" "$ASSETS/great-portland-street-ticket-hall.png"
    mv "$OUT/ticket-hall-cuts/ticket-gate.png" "$OUT/ticket-gate.png"
    cp "$OUT/ticket-gate.png" "$ROOT/src/assets/images/sprites/ticket-gate.png"
    for cut in "$OUT"/ticket-hall-cuts/*.png; do
      cp "$cut" "$ASSETS/great-portland-street-ticket-hall-$(basename "$cut")"
    done
    ;;
  hallway)
    $PY -I victims-flat-hallway.py "$OUT/hallway.png" "$OUT/hallway-table.png"
    cp "$OUT/hallway.png" "$ASSETS/victims-flat-hallway.png"
    cp "$OUT/hallway-table.png" "$ASSETS/victims-flat-hallway-table.png"
    ;;
  living-room)
    mkdir -p "$OUT/living-room-cuts"
    # prints the cut-outs' positions, their footprints and the walk area for the scene's data file
    $PY -I victims-flat-living-room.py "$OUT/living-room.png" "$OUT/living-room-cuts" | tee "$OUT/living-room-layout.json"
    cp "$OUT/living-room.png" "$ASSETS/victims-flat-living-room.png"
    for cut in "$OUT"/living-room-cuts/*.png; do
      cp "$cut" "$ASSETS/victims-flat-living-room-$(basename "$cut")"
    done
    ;;
  kitchen)
    mkdir -p "$OUT/kitchen-cuts"
    # prints the bin's position and footprint, the walk area and where the window's hole is
    $PY -I victims-flat-kitchen.py "$OUT/kitchen.png" "$OUT/kitchen-cuts" "$OUT/kitchen-window.png" | tee "$OUT/kitchen-layout.json"
    cp "$OUT/kitchen.png" "$ASSETS/victims-flat-kitchen.png"
    cp "$OUT/kitchen-window.png" "$ASSETS/victims-flat-kitchen-window.png"
    for cut in "$OUT"/kitchen-cuts/*.png; do
      cp "$cut" "$ASSETS/victims-flat-kitchen-$(basename "$cut")"
    done
    ;;
  bedroom)
    mkdir -p "$OUT/bedroom-cuts"
    # prints the layout; the fairy lights go straight into the scene's data
    $PY -I victims-flat-bedroom.py "$OUT/bedroom.png" "$OUT/bedroom-cuts" "$OUT/bedroom-window.png" \
      "$ROOT/src/features/scenes/victimsFlatBedroom/data/fairyLights.json" | tee "$OUT/bedroom-layout.json"
    cp "$OUT/bedroom.png" "$ASSETS/victims-flat-bedroom.png"
    cp "$OUT/bedroom-window.png" "$ASSETS/victims-flat-bedroom-window.png"
    for cut in "$OUT"/bedroom-cuts/*.png; do
      cp "$cut" "$ASSETS/victims-flat-bedroom-$(basename "$cut")"
    done
    ;;
  exterior)
    if [ -z "$2" ]; then
      echo "usage: ./build.sh exterior <photo of Great Portland Street station>" >&2
      exit 1
    fi
    git -C "$ROOT" show "db922cb^:src/assets/images/backgrounds/great-portland-street-exterior.png" > "$OUT/old-exterior.png"
    $PY -I great-portland-street-exterior.py "$2" "$OUT/old-exterior.png" "$OUT/exterior.png"
    cp "$OUT/exterior.png" "$ASSETS/great-portland-street-exterior.png"
    ;;
  laptop)
    mkdir -p "$OUT/laptop" "$ROOT/src/assets/images/laptop"
    $PY -I laptop-pages.py "$OUT/laptop"
    cp "$OUT"/laptop/*.png "$ROOT/src/assets/images/laptop/"
    ;;
  icons)
    mkdir -p "$OUT/ui"
    $PY -I ui-icons.py "$OUT/ui/evidence-box-icon.png" "$OUT/ui/notebook.png" "$OUT/ui" "$OUT/ui/cork-board.png"
    $PY -I evidence-box.py "$OUT/ui"
    mkdir -p "$ROOT/src/assets/images/ui"
    cp "$OUT"/ui/*.png "$ROOT/src/assets/images/ui/"
    ;;
  body)
    $PY -I victim-body.py sources/victim-body-pixellab.png "$OUT/victim-body.png"
    cp "$OUT/victim-body.png" "$ROOT/src/assets/images/objects/victim-body.png"
    ;;
  eyes)
    $PY -I npc-eyes.py sources/eyes/derek.png "$ROOT/src/assets/images/sprites/derek.png" 16 3 112,116,122
    $PY -I npc-eyes.py sources/eyes/constable.png "$ROOT/src/assets/images/sprites/constable.png" 8 4 60,54,41
    ;;
  neighbour)
    $PY -I neighbour-sprite.py sources/neighbour "$OUT/neighbour.png"
    cp "$OUT/neighbour.png" "$ROOT/src/assets/images/sprites/neighbour.png"
    ;;
  pedestrians)
    $PY -I pedestrian-sprites.py sources/pedestrians "$OUT/pedestrians" $(ls sources/pedestrians)
    for sheet in "$OUT"/pedestrians/pedestrian-*.png; do
      case "$sheet" in *.big.png) ;; *) cp "$sheet" "$ROOT/src/assets/images/sprites/" ;; esac
    done
    ;;
  soco)
    $PY -I soco-sprite.py sources/soco "$OUT/soco.png"
    cp "$OUT/soco.png" "$ROOT/src/assets/images/sprites/soco.png"
    ;;
  portraits)
    mkdir -p "$OUT/portraits"
    # prints where each one's eyes are, for its data
    $PY -I npc-portraits.py "$ROOT/src/assets/images/portraits" "$OUT/portraits" | tee "$OUT/portraits/eyes.json"
    cp "$OUT/portraits/portrait-soco.png" "$OUT/portraits/portrait-neighbour.png" \
      "$OUT/portraits/portrait-frank-angry.png" "$OUT/portraits/portrait-neighbour-drag.png" "$OUT/portraits/portrait-bartlet.png" "$OUT/portraits/portrait-bartlet-bite.png" \
      "$ROOT/src/assets/images/portraits/"
    ;;
  london)
    mkdir -p "$OUT/london"
    $PY -I london-night.py "$OUT/london/london-night.png" "$OUT/london/london-night-cloud.png" \
      "$ROOT/src/features/scenes/splash/data/londonLights.json" \
      "$ROOT/src/features/scenes/splash/data/londonTraffic.json"
    cp "$OUT/london/london-night.png" "$OUT/london/london-night-cloud.png" "$ASSETS/"
    ;;
  app-icons)
    mkdir -p "$OUT/app-icons" "$ROOT/public/icons"
    $PY -I app-icons.py "$ROOT/src/assets/images/portraits/portrait-frank-regular.png" \
      "$ROOT/src/assets/images/sprites/frank.png" "$OUT/app-icons"
    cp "$OUT"/app-icons/icon-*.png "$OUT/app-icons/apple-touch-icon.png" "$ROOT/public/icons/"
    cp "$OUT/app-icons/favicon.png" "$OUT/app-icons/favicon.ico" "$ROOT/public/"
    ;;
  items)
    mkdir -p "$OUT/items"
    $PY -I item-sprites.py "$OUT/items"
    cp "$OUT"/items/*.png "$ROOT/src/assets/images/objects/"
    ;;
  *)
    echo "usage: ./build.sh street | hallway | living-room | kitchen | bedroom | exterior <photo> | london | icons | app-icons | items | body | soco | neighbour | pedestrians | eyes | portraits" >&2
    exit 1
    ;;
esac
echo "Done. Preview images are in tools/backgrounds/$OUT/"
