# How the Paisa City models and pictures are made

You do not need any of this to play or to change the game's code. It is here so you can change a car, a wall or a person and build the file again.

You need Python 3 with `numpy`, `Pillow` and `bpy` (Blender as a Python module). Every script writes into `../world` unless you give it another folder.

| To change | Run | It writes |
|---|---|---|
| A vehicle | `python vehicles.py NAME` for each of `hatch sedan suv jeep sport bus scooter taxi auto`, then `python pack.py` | `cars.json` |
| The leaves | `python leaves.py` | `leaves.webp` |
| Walls and ground | `sh get_photos.sh`, then `python facade.py` | `walls0.webp` to `walls3.webp`, `wallsd.webp`, `wallsp.webp` |
| People | `python people.py`, then `python skins.py` | `people.json`, `people.webp` |

`look.py` draws one vehicle to a picture so you can check it without starting the game.

## Files needed for the people

They come from [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) and are too big to keep here. Put them all in one folder, `tools/rocketbox/`.

**Bodies (`.fbx`):** Male_Adult_02, 03, 08, 12, 14, 15; Business_Male_06, 07; Police_Male_05; Female_Adult_02, 05, 08, 10; Business_Female_01.

**Pictures (`_body_color.tga` and `_head_color.tga` for each):** m014, m003, m004, m007, m012, m204, m025, m018, m169, f005, f008, f201, f002, f014.

**Movements (`.max.fbx`):** m_walk_neutral_01, f_walk_neutral_01, m_run_neutral, m_idle_neutral_01, f_idle_neutral_01, m_wave_01, m_cell_phone_talk_01, m_gestic_talk_neutral_01, m_sit_chair_idle_neutral_01.
