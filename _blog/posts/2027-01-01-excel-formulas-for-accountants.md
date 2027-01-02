---
description: Eight Excel formulas for accountants, used in order on one invoice list: clean it, find duplicates, check dates, total accounts and compare.
seo_title: Excel Formulas for Accountants: 8 to Learn First
updated: 2027-01-02
---
# Eight Excel Formulas for Accountants, in the Order You'd Use Them on an Invoice List

*A worked example for accounting and audit students. This story was written with the assistance of AI.*

Picture a list of invoices in Excel: vendor in column A, invoice number in B, date in C, amount in D and account in E, from row 2 to row 500. Eight formulas will take you from that raw list to one you can test.

## Clean it first {data-q="Why does an Excel lookup fail when the value is there?"}

A lookup often fails on a value you can see because of an extra space. "INV-009 " with a space at the end doesn't match "INV-009". `=TRIM(B2)` removes the spaces at both ends. Put the result in a new column and leave the original alone, so anyone can see what you changed.

## Look for invoices entered twice {data-q="How do you find duplicate invoices in Excel?"}

Use COUNTIFS to count how often the same vendor and invoice number appear together:

`=IF(COUNTIFS($A$2:$A$500, A2, $B$2:$B$500, B2)>1, "Check", "")`

Copy it down the list. Open the invoices behind each marked row before you call it an error, because the entry may be wrong and the payment fine.

This formula misses "INV-001" typed as "INV 001". My [duplicate invoice checker](https://github.com/ahnafbarizeenan/duplicate-invoice-checker), written in Python, catches that one.

## Check the dates

`=IF(EOMONTH(C2,0)=DATE(2026,12,31), "In period", "Check")`

EOMONTH returns the last day of a month, so this marks anything outside December 2026. It's a start on cut-off testing. It reads only the date somebody typed, and the delivery note may tell a different story.

## Add up one account {data-q="How do you total one account for one month in Excel?"}

SUMIFS adds the amounts that meet every condition you give it. This one totals Repairs for December:

`=SUMIFS(D2:D500, E2:E500, "Repairs", C2:C500, ">="&DATE(2026,12,1), C2:C500, "<="&DATE(2026,12,31))`

If you learn only one formula from this page, make it SUMIFS. COUNTIFS works almost the same way, so the second comes nearly free.

## Compare with another list

To bring in a figure from elsewhere, use XLOOKUP:

`=XLOOKUP("INV-007", B2:B500, D2:D500, "Not found")`

Excel 2016 and 2019 [don't have it](https://support.microsoft.com/en-us/excel/functions/xlookup-function). There, `=INDEX(D2:D500, MATCH("INV-007", B2:B500, 0))` does the same job.

Say the figure you're comparing with is now in column F. Excel stores some decimals with tiny rounding differences, so two amounts that both show 100.30 may not be equal. `=ROUND(D2-F2, 2)=0` gives TRUE when they agree to two decimal places.

To see only the big differences, use `=IF(ABS(D2-F2)>1000, "Review", "")`. ABS ignores the minus sign, so you catch them in both directions. In an audit the team sets that limit, so ask before you pick a number.

## Be careful with IFERROR {data-q="Should you hide Excel errors with IFERROR?"}

Hide an error only when you know why it's there. `=IFERROR(D2/F2, "No prior figure")` is fine when F2 is empty because the account is new.

But [IFERROR](https://support.microsoft.com/en-us/excel/functions/iferror-function) catches everything, including a misspelt formula name or a deleted cell. If it returns 0 or a blank, a broken formula looks like a clean result.

To practise, make up 20 invoices, add one duplicate and one wrong date, and see whether your formulas find them.
