# Visage Wiki — data collection sheet
Start with the first table. Data can be collected in simple notes, spreadsheet rows, or this document's structure; there is no need to enter JSON by hand.

## 1. Each Visage (highest priority)
| Name (English in game) | Quality | Set | Cost (1/3/4) | Core Effect | Source / how to obtain | Evidence / patch |
|---|---|---|---|---|---|---|

- Record the exact name and quality. If two qualities are separate entries, record separately.
- Core Effect: exact effect in your own words with factual stat values; explicitly write "No core effect" if confirmed; leave unknown if not checked.
- Each source: name of content, shop, event or requirement. Random drop quantities are not required.
- No need for duplicate screenshots if the information can be transcribed. Mark missing fields and ambiguous translations.

## 2. Set effects
| Set name | Pieces (2/4 or Kushala 1/2) | Effect text and numerical stats | Condition/duration/cooldown | Evidence / patch |
|---|---|---|---|---|

Record both thresholds separately. The data model supports both active simultaneously. Do not assume higher bonus replaces the lower one.

## 3. Character recommendation
| Character | Main/Sub | Recommended set(s) | Why/condition | Origin (in-game or original recommendation) |
|---|---|---|---|---|

Two entries per character (main, sub). Distinguish in-game recommendation and personal advice; do not invent a ranking.

## 4. Sketch / Level
| Quality | From → to level | EXP | Zenny | Sketch unlock | Brush count | Zenny for Sketch | Evidence |
|---|---|---|---|---|---|---|---|

Separate record for actual Sketch stat ranges when known:
| Visage name | Stat | Minimum | Maximum | Unit | Evidence |
|---|---|---|---|---|---|

Do not infer complete min/max from one observed stat; record actual observed value in notes until range is known. Reshuffle: record unlock condition, cost, and whether all existing stats change.

## JSON schema
The app's "Empty template" exports a file like this:
```json
{
  "format": "mho-wiki",
  "schema_version": 1,
  "dataset_version": "review-1",
  "visages": [],
  "set_effects": [],
  "recommendations": [],
  "gear": [],
  "builds": []
}
```
`visages` row: `id`, `name`, `quality` (Rare/Epic/Superior), `set` (exact set name), `cost` (1/3/4), `core_effect` (text or null if unknown; explicit text "No core effect" if confirmed), `sources` (string array), `sketch_stats` (array of {name,min,max,unit}, nullable range/unit), `source` (short evidence reference, max 100 characters), `verification` (observed/candidate/conflicting), `patch` (string or null).
`set_effects`: `set`, `pieces` (ordinary 2/4, Kushala 1/2), `effect`, `source`, `verification`, `patch`.
`recommendations`: `character`, `role` (main/sub), `sets` (one to five exact names), `notes`, `source`, `verification`, `patch`.
No personal profile data in Wiki files. Importing replaces only the supplemental Wiki. Level/Sketch tables currently live in review code, not in JSON; deliver those tables for integration separately.

## Excel with photos — supported review workflow
Continue making the workbook in whichever sheet layout is convenient. For reliable identification, keep a Visage's photo on the same row as its name, quality, set and cost; if using a separate image sheet, include the exact Visage name and quality beside each image. A cell containing an embedded image is fine. Do not rename or individually upload every photo. Leave uncertain numbers blank; preserve exact values from the game. When the workbook is provided, inspect the actual columns, cell/image anchors and duplicates before converting.

The browser now supports an illustrated Wiki package (`format: mho-wiki-illustrated`, `schema_version: 1`, `dataset: <existing mho-wiki object>`, `photos: []`). Each photo record is `{visage_id, mime, data, source}`, where data is base64 raster bytes, mime is JPEG/PNG/WebP, and source is a short evidence/credit label. Only one photo per Visage ID. The converter should resize images to a reasonable gallery size (e.g. 512 pixels on the longer side) and compress to at most 180 KiB, preserving visibility. File cap 40 MiB; text-only Wiki files remain capped at 5 MiB. Large sets may need a consolidated compressed package rather than separate upload operations; inspect image budgets after the workbook arrives.

Open Wiki → Kelola data Wiki lokal to preview and import the converted package. The import is atomic: a full package replaces the supplemental Wiki and its photos; a text-only import keeps photos only when exact ID/name/quality/set identity is unchanged. Gallery/photos remain local, outside the public website bundle. Export data & photos before moving devices or clearing browser storage. Existing profile and workspace backups do not include the Wiki package.

The Excel workbook itself is not yet provided or converted. Do not assume image attribution or redistribution rights. For now, photos are local reference material; a public Wiki with photos requires reviewing rights before publishing them.
