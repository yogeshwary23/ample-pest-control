# Image sources and licences

Photographs are genuine photographs from stock / open-licence libraries, with one exception: `about/a_realistic_high_quality_photo_of_a_pest_control.webp` (home page, Why Choose Us) is an **AI-generated image supplied by the website owner**. It does not show a real technician, property or job.

The home-page hero (`hero/hero-scene*.webp`, `hero/hero-flyers*.webp`) is a composite illustration built from real photographs by `scripts/render-hero/compose.mjs`. The shield, grass and small plants are drawn in code. It is not AI-generated, and it does not show a client property or a real treatment. Originals used (kept in `scripts/render-hero/sources/`):

| Part | Original | Website | Licence | Author | Changes |
| --- | --- | --- | --- | --- | --- |
| House | [source](https://pexels.com/photo/1396132) | Pexels | [Pexels License](https://www.pexels.com/license/) | Binyamin Mellish | Cut from its sky and surroundings, colour graded |
| Garden backdrop | [source](https://wordpress.org/photos/photo/70867aad98/) | WordPress Photo Directory | CC0 1.0 | Rajendra Jaladevi Krishnarao Ghorpade | Blurred, darkened |
| Winged termite | [source](https://commons.wikimedia.org/w/index.php?curid=54615135) | Wikimedia Commons | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | Judy Gallagher | Background removed |

The cockroach, mosquito and ant in the hero are the cut-outs listed under `pests/` below. Keep the `/image-credits` page: the termite and ant licences require attribution.
They are **representative service imagery**: they do not show Ample Pest Control Services staff, equipment or client sites.

Downloaded 2026-12-10. Each photo is self-hosted as WebP (plus a `-sm` 720px variant). Changes made: resized and re-encoded; pest cut-outs also had the background removed.

- Unsplash License: https://unsplash.com/license (free commercial use, credit appreciated)
- Wikimedia Commons files carry the licence listed per row. **CC BY / CC BY-SA files require attribution** — the site publishes it on the `/image-credits` page. Keep that page if you keep those images.

| File | Original | Website | Licence | Author | Used in |
| --- | --- | --- | --- | --- | --- |
| `hero/technician-spraying-home.webp` | [source](https://unsplash.com/photos/a-man-with-a-vacuum-in-front-of-a-house-UjGSnzfDUl8) | Unsplash | Unsplash License | Pro Pest Control Canberra | Open Graph image |
| `services/cockroach/cockroach-close-up.webp` | [source](https://unsplash.com/photos/a-cockroach-crawls-on-a-textured-gray-surface-4483bIt1Ee8) | Unsplash | Unsplash License | Cecep Rahmat | Cockroach Control |
| `services/bed-bug/bed-bug-on-fibres.webp` | [source](https://commons.wikimedia.org/wiki/File:Cimex_lectularius_(bed_bug)_(5975917188).jpg) | Wikimedia Commons | CC BY-SA 2.0 ([terms](https://creativecommons.org/licenses/by-sa/2.0)) | Gilles San Martin from Namur, Belgium | Bed Bug Control |
| `services/termite/termite-workers.webp` | [source](https://commons.wikimedia.org/wiki/File:Odontotermes_obesus_Termites_Isoptera_(1)_22.jpg) | Wikimedia Commons | CC BY-SA 4.0 ([terms](https://creativecommons.org/licenses/by-sa/4.0)) | Nikhil More | Termite Control |
| `services/termite/termite-damaged-wood.webp` | [source](https://commons.wikimedia.org/wiki/File:Termite_damage.JPG) | Wikimedia Commons | CC BY-SA 3.0 ([terms](http://creativecommons.org/licenses/by-sa/3.0/)) | Alton | Termite Control detail |
| `services/mosquito/mosquito-close-up.webp` | [source](https://unsplash.com/photos/a-close-up-of-a-mosquito-on-a-flower-nV5JVevF66M) | Unsplash | Unsplash License | David Clode | Mosquito Control |
| `services/ant/ants-on-stone-surface.webp` | [source](https://unsplash.com/photos/a-group-of-ants-crawling-on-a-rock-bBcIWfrqyv8) | Unsplash | Unsplash License | Joshua Manjgo | Ant Control |
| `services/fly/housefly-close-up.webp` | [source](https://unsplash.com/photos/a-close-up-of-a-fly-on-a-rock-6d2BKkK6SNM) | Unsplash | Unsplash License | Abhinav Arya | Fly Control |
| `services/rodent/rat-at-entry-gap.webp` | [source](https://unsplash.com/photos/selective-focus-photo-of-rodent-KKPV5hGmQkA) | Unsplash | Unsplash License | Svetozar Cenisev | Rodent Control |
| `services/spider/spider-on-web.webp` | [source](https://unsplash.com/photos/brown-spider-on-spider-web-during-daytime--RJQvBkNHD0) | Unsplash | Unsplash License | Adrian Infernus | Spider Control |
| `services/lizard/house-gecko-on-wall.webp` | [source](https://unsplash.com/photos/a-small-gecko-crawling-on-a-wall-k9MRNyuymOo) | Unsplash | Unsplash License | HorseRat | Lizard Control |
| `services/wood-borer/furniture-beetle.webp` | [source](https://commons.wikimedia.org/wiki/File:Furniture_beetle_(woodworm)_(NH266)_(14571152136).jpg) | Wikimedia Commons | CC BY 2.0 ([terms](https://creativecommons.org/licenses/by/2.0)) | David Short from Windsor, UK | Wood Borer Control (cropped to remove the date stamp) |
| `services/silverfish/silverfish-insect.webp` | [source](https://commons.wikimedia.org/wiki/File:LepismaSaccharina.jpg) | Wikimedia Commons | CC BY-SA 3.0 ([terms](https://creativecommons.org/licenses/by-sa/3.0)) | Christian Fischer | Silverfish Control |
| `about/garden-sprayer-walk.webp` | [source](https://unsplash.com/photos/person-walks-down-a-path-with-a-sprayer-EzKtdZng9Gc) | Unsplash | Unsplash License | MESTO Sprayers Sprühgeräte | About page |
| `about/pressure-sprayer-equipment.webp` | [source](https://unsplash.com/photos/man-operating-a-yellow-and-orange-pressure-sprayer-outdoors-K5BsRdQMc2Q) | Unsplash | Unsplash License | MESTO Sprayers Sprühgeräte | About page, Services page |
| `residential/house-with-garden.webp` | [source](https://unsplash.com/photos/modern-house-with-large-windows-and-a-green-lawn-d2hYqpR0YS0) | Unsplash | Unsplash License | Alef Morais | Residential: Houses |
| `residential/apartment-building.webp` | [source](https://unsplash.com/photos/a-tall-building-with-many-windows-RUOLhYJF75w) | Unsplash | Unsplash License | Jacob Vathikulam | Residential: Apartments |
| `residential/society-courtyard-gardens.webp` | [source](https://unsplash.com/photos/top-view-of-building-with-trees-IfmqOuOkaOA) | Unsplash | Unsplash License | CHUTTERSNAP | Residential: Societies, society sanitization |
| `residential/living-room-with-plants.webp` | [source](https://unsplash.com/photos/a-living-room-filled-with-furniture-and-a-fire-place-rYuZ6WdEX_8) | Unsplash | Unsplash License | Annie Spratt | Residential category |
| `residential/technician-treating-home.webp` | [source](https://unsplash.com/photos/a-person-in-protective-suit-cleans-a-carpet-Ddzir2TCR2g) | Unsplash | Unsplash License | California Steam & Dry Carpet Cleaning | Pest Control and Residential categories |
| `commercial/restaurant-dining-room.webp` | [source](https://unsplash.com/photos/a-room-with-tables-and-chairs-e4B5AvA7Jqo) | Unsplash | Unsplash License | Glenov Brankovic | Restaurants and Hotels |
| `commercial/hotel-reception-desk.webp` | [source](https://unsplash.com/photos/reception-desk-in-hotel-lobby-8BYahZcwYgI) | Unsplash | Unsplash License | Dylan Calluy | Hotel sanitization |
| `commercial/open-plan-office.webp` | [source](https://unsplash.com/photos/man-in-blue-dress-shirt-sitting-on-rolling-chair-inside-room-with-monitors-wawEfYdpkag) | Unsplash | Unsplash License | Austin Distel | Offices, Commercial category |
| `commercial/hospital-corridor.webp` | [source](https://unsplash.com/photos/empty-hospital-corridor-with-benches-and-doors-Pk-KuizxQv8) | Unsplash | Unsplash License | Tasha Kostyuk | Hospitals and Nursing Homes |
| `commercial/empty-classroom.webp` | [source](https://unsplash.com/photos/empty-classroom-with-desks-and-chalkboard-PDRFeeDniCk) | Unsplash | Unsplash License | Ivan Aleksic | Schools and Colleges |
| `commercial/warehouse-aisle.webp` | [source](https://unsplash.com/photos/large-warhause-GK8x_XCcDZg) | Unsplash | Unsplash License | Ruchindra Gunasekara | Godowns |
| `commercial/food-processing-hall.webp` | [source](https://unsplash.com/photos/white-and-green-metal-stand-KR9j7uqFhnI) | Unsplash | Unsplash License | Petr | Food Processing Plants |
| `commercial/office-park-building.webp` | [source](https://unsplash.com/photos/amar-tech-park-building-with-glass-facade-above-green-trees-AUZwKgv7Rv8) | Unsplash | Unsplash License | Abhishek Kumar | Corporate Offices and Business Parks |
| `sanitization/surface-spraying.webp` | [source](https://unsplash.com/photos/a-man-in-a-protective-suit-walking-with-a-dog-uQX2N8U-G3Q) | Unsplash | Unsplash License | Yk K | Surface Spraying, Sanitization category |
| `sanitization/ulv-mist-treatment.webp` | [source](https://unsplash.com/photos/person-wearing-ppe-sanitizes-a-train-station-platform-QOMK7fs7gIY) | Unsplash | Unsplash License | jameson wu | ULV Fogging |
| `sanitization/thermal-fogging.webp` | [source](https://unsplash.com/photos/man-in-black-jacket-standing-on-stage-2hRHb1OGRYs) | Unsplash | Unsplash License | Diego San | Thermal Fogging |
| `pests/cockroach.webp` | [source](https://commons.wikimedia.org/wiki/File:Periplaneta_americana_-_American_cockroach_(25859665686).jpg) | Wikimedia Commons | CC0 ([terms](http://creativecommons.org/publicdomain/zero/1.0/deed.en)) | Insects Unlocked | Cockroach card interaction — background removed, cropped |
| `pests/mosquito.webp` | [source](https://unsplash.com/photos/a-mosquito-on-a-white-background-h3bdJDo7rrQ) | Unsplash | Unsplash License | Tonmoy Iftekhar | Mosquito card interaction — background removed |
| `pests/mouse.webp` | [source](https://commons.wikimedia.org/wiki/File:%D0%94%D0%BE%D0%BC%D0%BE%D0%B2%D0%B0%D1%8F_%D0%BC%D1%8B%D1%88%D1%8C_(Mus_musculus),_%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B0.jpg) | Wikimedia Commons | CC BY-SA 4.0 ([terms](https://creativecommons.org/licenses/by-sa/4.0)) | Dion Art | Rodent card interaction — background removed |
| `pests/fly.webp` | [source](https://unsplash.com/photos/a-close-up-of-a-mosquito-on-a-white-background-FEjbNk2vNV0) | Unsplash | Unsplash License | Nicolas Hoizey | Fly card interaction — background removed |
| `pests/ant.webp` | [source](https://commons.wikimedia.org/wiki/File:Myrmecotypus_mazaxoides_(10.3897-zse.97.64766)_Figure_7.jpg) | Wikimedia Commons | CC BY 4.0 ([terms](https://creativecommons.org/licenses/by/4.0)) | Perger R, Dupérré N (2021) Myrmecotypus mazaxoides sp. nov. – a new ground-dwelling, carpenter ant-resembling sac spider species from the Bolivian orocline, with indirect evidence for species-specific mimicry (Araneae, Corinnidae, Castianeirinae). Zoosystematics and Evolution 97(1): 273-280. https://doi.org/10.3897/zse.97.64766 | Ant card interaction — background removed, cropped |

`og-image.jpg` is a 1200×630 crop of `hero/technician-spraying-home.webp`.

## Client assets still needed

| File to add | Purpose |
| --- | --- |
| Higher-quality logo (optional) | The supplied `ample-logo.png` is a JPEG with a white background |
| `public/images/about/team.webp` | Optional real team photograph (see README) |

## 3D hero textures (`public/hero3d/`)

Poly Haven, CC0 (https://polyhaven.com/license), resized: white_plaster_02 (normal map), oak_veneer_01, granite_tile, pavement_02, leafy_grass, wood_table_worn, concrete_floor_02. The 3D models and insects are made in code.

