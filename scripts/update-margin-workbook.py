#!/usr/bin/env python3
"""Adds a 'Production promo limits' sheet to the margin workbook using the same
conservative model as gen-promo-limits.py, and marks the first-pass columns as superseded.
Usage: python3 scripts/update-margin-workbook.py docs/margin-audit/printify-catalog-variants-2026-12-01.json docs/margin-audit/Rimani_Moda_Margin_Audit.xlsx"""
import json, math, sys
from openpyxl import load_workbook
from openpyxl.styles import Font, PatternFill, Alignment
rows = [r for r in json.load(open(sys.argv[1])) if r["Availability"] == "In stock"]
TAX, FEE_PCT, FEE_FIXED, BUF, FLOOR = 0.07, 0.044, 0.30, 2.00, 0.10
ORN = "RIMANI Christmas Bunny Heart Ornament"
best = {}
for r in rows:
    pid, P, C = r["Product ID"], r["Retail price - Printify variant (USD)"], r["Production cost (USD)"]
    d = best.setdefault(pid, dict(name=r["Product name"], lim=1.0, var="", n=0, excl=0, lo=P, hi=P))
    d["lo"], d["hi"] = min(d["lo"], P), max(d["hi"], P)
    if r["Product name"].startswith(ORN) and "1 pc" in r["Variant"]:
        d["excl"] += 1; continue
    Sb = max(r["US shipping 1st item (USD)"], r["CA shipping 1st item (USD)"]) + BUF
    Pd = (C*(1+TAX) + TAX*Sb + FEE_PCT*Sb + FEE_FIXED) / (1 - FEE_PCT - FEE_FIXED*0 - FLOOR)
    lim = max(0.0, 1 - Pd/P); d["n"] += 1
    if lim < d["lim"]: d["lim"], d["var"] = lim, r["Variant"]
wb = load_workbook(sys.argv[2])
for n in ("Production promo limits", "READ ME"):
    if n in wb.sheetnames: del wb[n]
ws = wb.create_sheet("Production promo limits", 0)
ws.append(["Product", "Max discount (production)", "Price range", "Lowest-margin variant (sets the limit)", "Variants counted", "Excluded variants"])
for c in ws[1]: c.font = Font(bold=True, color="FFFFFF"); c.fill = PatternFill("solid", fgColor="1F3A5F"); c.alignment = Alignment(wrap_text=True, vertical="top")
for d in sorted(best.values(), key=lambda x: x["lim"]):
    lim = math.floor(d["lim"]*100)/100 if d["n"] else 0
    ws.append([d["name"], lim, f"${d['lo']:.2f}-${d['hi']:.2f}", d["var"] or "n/a (all excluded)", d["n"], d["excl"]])
    ws.cell(ws.max_row, 2).number_format = "0%"
for col, w in zip("ABCDEF", [46, 14, 16, 38, 10, 10]): ws.column_dimensions[col].width = w
ws.row_dimensions[1].height = 45
rm = wb.create_sheet("READ ME", 0)
for l in [["Production promo limits (Dec 1, 2026)"],
 ["Source of truth: sheet 'Production promo limits'; same numbers as src/lib/promo-limits.ts (scripts/gen-promo-limits.py)."],
 ["Model: production cost x1.07 (7% Printify tax) + 7% tax on shipping; Stripe fee 4.4% x (price + shipping) + $0.30 (Canadian card); shipping = max(US, CA quote) + $2 buffer; shipping passes through to the customer."],
 ["Rule: profit >= 10% of the discounted sale price on the lowest-margin in-stock variant, floored to a whole percent."],
 ["Single-piece Bunny Heart Ornament variants never get a discount."],
 ["'By product' columns I-K use the first-pass model (7% tax only in column J, no shipping buffer). They are SUPERSEDED; do not use them for promotions."],
 ["Unverified: international/Canadian Stripe fee (published pricing, not seen on a real charge); Printify sales tax; live shipping for 20 products."]]: rm.append(l)
rm["A1"].font = Font(bold=True, size=13); rm.column_dimensions["A"].width = 140
bp = wb["By product"]
for c in ("I1", "J1", "K1"): bp[c].value = "SUPERSEDED (first-pass model): " + bp[c].value; bp[c].font = Font(bold=True, color="9C0006")
wb.save(sys.argv[2])
print(len(best), "products")
