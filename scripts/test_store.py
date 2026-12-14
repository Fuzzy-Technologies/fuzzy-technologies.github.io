"""Validate the public contract and invariants not expressed by JSON Schema."""

import copy
import json
from pathlib import Path
import unittest

from jsonschema import Draft7Validator, ValidationError

STORE = Path(__file__).resolve().parents[1] / "store"
SCHEMA = json.loads((STORE / "schema.v1.json").read_text(encoding="utf-8"))
CATALOG = json.loads((STORE / "catalog.v1.json").read_text(encoding="utf-8"))


def validate(data):
    Draft7Validator.check_schema(SCHEMA)
    Draft7Validator(SCHEMA).validate(data)

    def unique(rows, key):
        values = [row[key] for row in rows]
        if len(values) != len(set(values)):
            raise ValueError(f"Duplicate {key} in {values}")

    unique(data["items"], "id")
    unique(data["items"], "order")
    if not any(item.get("sale_status", "active") == "active" for item in data["items"]):
        raise ValueError("No active products")
    direct = []
    for item in data["items"]:
        for asset in [item["cover"], *item.get("gallery", [])]:
            name = asset["url"].split("/")[-1]
            last = 0
            for preview in asset["previews"]:
                width = preview["width"]
                if not last < width <= asset["width"] or not preview["url"].endswith(f"/{name}-{width}.webp"):
                    raise ValueError(f"Invalid preview sequence for {name}")
                last = width
        formats = item["formats"]
        unique(formats, "id")
        unique(formats, "order")
        active = item.get("sale_status", "active") == "active"
        if active and not any(fmt["enabled"] for fmt in formats):
            raise ValueError(f"No available formats for {item['id']}")
        for fmt in formats:
            unique(fmt["links"], "order")
            if active and fmt["enabled"] and not any(link["enabled"] for link in fmt["links"]):
                raise ValueError(f"No active links for {item['id']}/{fmt['id']}")
            if "direct" in fmt:
                direct.append(fmt["direct"])
    unique(direct, "offer_id")


class StoreContract(unittest.TestCase):
    def test_public_catalog(self):
        validate(CATALOG)

    def test_reject_invalid_catalogs(self):
        for mutate in [
            lambda c: c.update(items=[]),
            lambda c: c.update(schema_version=2),
            lambda c: c["items"][0].update(sale_status="typo"),
            lambda c: [item.update(sale_status="withdrawn") for item in c["items"]],
            lambda c: c["items"].append(c["items"][0]),
            lambda c: c["items"][0]["title"].pop("ru"),
            lambda c: c["items"][0]["cover"]["previews"][0].update(width=1),
            lambda c: c["items"][0]["formats"][0].update(customer="private"),
            lambda c: c["items"][0]["formats"][0].update(direct={
                "offer_id": "test", "enabled": True, "fulfillment": "shipping"}),
            lambda c: c["items"][0]["formats"][0]["links"][0].update(url="https://example.org/book.pdf"),
            lambda c: [link.update(enabled=False) for link in c["items"][0]["formats"][0]["links"]],
        ]:
            with self.subTest(mutation=mutate), self.assertRaises((ValueError, ValidationError)):
                data = copy.deepcopy(CATALOG)
                mutate(data)
                validate(data)
