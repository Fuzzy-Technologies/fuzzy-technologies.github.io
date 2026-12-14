# Public product catalog v1

Edit only [store/catalog.v1.json](../store/catalog.v1.json) for product changes. The
[Draft 7 schema](../store/schema.v1.json) is a closed contract. The first release
preserves the five products from history_math at ee79677528ada89629a52a5e8a6378485ccad645,
including the gallery, shop link, original URLs and responsive previews.

## Publishing

1. Preserve stable item IDs and format IDs. Increment the catalog version for every
   data change. Keep the v1 filenames and schema version for compatible updates.
   Publish breaking versions alongside v1 under new filenames.
2. Keep public bilingual copy, public images and seller landing pages only. Never
   put sale files, access tokens, customer details or checkout data in the repository.
   Use the existing content-addressed image URLs. Check the original and each WebP
   against its URL digest and dimensions. List previews in ascending width.
3. Run `python -m pip install jsonschema==4.25.1` and
   `python -m unittest discover -s scripts -p 'test_*.py'` from the repository root.
   Review the company shop in both languages and merge through a PR.
4. Give consumers the **merged commit SHA**. Each consumer independently upgrades
   its lock through a PR. Restore a previous lock to roll back one consumer.

## Taking a product off sale

Set the item field `"sale_status": "withdrawn"` and increment the catalog version.
Keep the ID, images, format settings and seller URLs. Withdrawal overrides every
category or explicit product selection, including in the journal and Academy.
An omitted field means `active` for compatibility with the first catalog. To
restore a product, set `"sale_status": "active"` and check its sellers.
Update each pinned consumer after merging. Direct seller pages and previously
published copies of the public JSON remain accessible. This flag controls
storefront visibility only. To stop orders at a seller, change its listing
separately. For a single format or seller, use its existing `enabled` switch.

## Rendering

The company Pages site reads its own /store/catalog.v1.json. The two shop routes
share a company-only layout. The journal and Academy can fetch both files from
`https://raw.githubusercontent.com/Fuzzy-Technologies/fuzzy-technologies.github.io/<40-hex-commit>/store/`
at build time. Pin the schema and data hashes, validate before rendering and
fail on missing files, incompatible versions or an empty result. Never publish
a failed build. Clients own their UI, selection and translations of UI controls.

Select the union of category and product ID allowlists (the company uses
`data-categories` and `data-ids`). Sort items, formats within an item, and
links within a format by ascending numeric order. Show enabled external links
of enabled formats only. A shared seller URL may have distinct meanings for
different formats. Preserve both. The top-level shop link is separate.

Each optional `direct` record reserves a unique offer ID. It is always disabled
in v1 and has no URL. A later service would verify payment before authorizing a
protected download, or collect an address, quote delivery, take payment and
ship a physical order. Neither flow is implemented by Pages.
