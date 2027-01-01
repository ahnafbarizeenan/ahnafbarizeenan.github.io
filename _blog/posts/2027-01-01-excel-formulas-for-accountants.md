---
description: Eight Excel formulas for accounting students, with audit examples for monthly totals, matching, duplicate invoices and cut-off dates.
seo_title: Excel Formulas for Accountants: 8 to Learn First
---
# Excel Formulas for Accountants: 8 to Learn First, With Audit Examples

*Simple formulas for totals, matching, duplicates and cut-off checks. This story was written with the assistance of AI.*

The most useful Excel formulas for accountants are SUMIFS, XLOOKUP, COUNTIFS, EOMONTH, ROUND, ABS, TRIM and IFERROR. Between them they add up accounts, match records, find duplicates and check dates.

I'm a Chartered Accountancy student in Dhaka, so the examples here lean towards audit. They all use one small invoice list:

- column A: vendor
- column B: invoice number
- column C: date
- column D: amount
- column E: account

The data runs from row 2 to row 500.

## 1. How do you total one account for one month?

Use SUMIFS. It adds the amounts that meet every condition you give it.

`=SUMIFS(D2:D500, E2:E500, "Repairs", C2:C500, ">="&DATE(2026,12,1), C2:C500, "<="&DATE(2026,12,31))`

This gives you the Repairs total for December 2026. You can compare it with the ledger balance for the same month.

## 2. How do you match an invoice to another list?

Use XLOOKUP. It finds a value in one column and returns the matching value from another.

`=XLOOKUP("INV-007", B2:B500, D2:D500, "Not found")`

It looks for an exact match unless you tell it otherwise. The last part is the message you see when there's no match.

[Microsoft says](https://support.microsoft.com/en-us/excel/functions/xlookup-function) XLOOKUP isn't available in Excel 2016 or 2019. In those versions, use INDEX and MATCH:

`=INDEX(D2:D500, MATCH("INV-007", B2:B500, 0))`

## 3. How do you find duplicate invoices in Excel?

Use COUNTIFS to count how often the same vendor and invoice number appear together.

`=IF(COUNTIFS($A$2:$A$500, A2, $B$2:$B$500, B2)>1, "Check", "")`

Put it in row 2 and copy it down. Every row marked "Check" has at least one twin. Open the actual invoices before you call it an error, because the data entry may be wrong and the payment fine.

This won't catch "INV-001" typed as "INV 001". I wrote a small [duplicate invoice checker in Python](https://github.com/ahnafbarizeenan/duplicate-invoice-checker) that does.

## 4. How do you check that an entry is in the right month?

Use EOMONTH, which returns the last day of a month.

`=IF(EOMONTH(C2,0)=DATE(2026,12,31), "In period", "Check")`

This is a quick first step for cut-off testing. It only reads the date someone typed, so you still need the delivery note or invoice to see when the sale or purchase really happened.

## 5. Why does Excel show a difference when two totals look equal?

Excel stores some decimals with tiny rounding differences, so two totals that both show 100.30 may not be exactly equal. ROUND fixes the comparison.

`=ROUND(D2-F2, 2)=0`

Here F2 holds the figure you're comparing with. The answer is TRUE when the two agree to two decimal places.

## 6. How do you flag large differences?

Use ABS. It ignores the minus sign, so you catch differences in both directions.

`=IF(ABS(D2-F2)>1000, "Review", "")`

Replace 1000 with the limit that applies to your work. In an audit, the team sets that limit, so ask before you choose a number.

## 7. Why does a lookup fail when the value is there?

Often it's an extra space. "INV-009 " with a space at the end is different from "INV-009". TRIM removes spaces from the start and end.

`=TRIM(B2)`

Put the cleaned values in a new column and leave the original alone, so anyone can see what you changed.

## 8. Should you hide errors with IFERROR?

Only when you know why the error is there. [IFERROR](https://support.microsoft.com/en-us/excel/functions/iferror-function) replaces any error with the value you choose.

`=IFERROR(D2/F2, "No prior figure")`

That's fine when F2 is empty because the account is new. But IFERROR catches every type of error, including a misspelt formula name or a deleted cell. If you return 0 or a blank, a broken formula can look like a clean result.

## Which Excel formula should an accounting student learn first?

SUMIFS. Checking an account total is an everyday job, and COUNTIFS works almost the same way, so you learn two at once. Move on to XLOOKUP next, or INDEX and MATCH if your office uses an older version.

Try them on a list of 20 made-up invoices. Add one duplicate and one wrong date, then see if your formulas find them.

*I'm Ahnaf Bari Zeenan, a Chartered Accountancy student at ICAB and an article student in Dhaka, Bangladesh. My projects are on [my portfolio](https://ahnafbarizeenan.github.io/).*
