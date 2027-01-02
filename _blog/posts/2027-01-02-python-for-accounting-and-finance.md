---
description: Python for accounting and finance, shown with a small ledger that's out by Tk 27. Copy a short script, find the swapped digits and learn why.
seo_title: Python for Accounting and Finance: How to Start
---
# Python for Accounting and Finance: Find a Tk 27 Mistake With Your First Script

*A small ledger, a short script and one typing error. This story was written with the assistance of AI.*

Here's a ledger that doesn't balance. Save it as `ledger.csv`:

```
date,account,debit,credit
2026-12-01,Rent,15000.00,0
2026-12-01,Bank,0,15000.00
2026-12-05,Office supplies,1250.50,0
2026-12-05,Bank,0,1250.50
2026-12-20,Office supplies,830.25,0
2026-12-20,Bank,0,803.25
```

The debits and credits are out by Tk 27. You could find the mistake by eye in six rows. In six thousand you'd want help, and that's where Python earns its place in accounting and finance.

## The script

Save this as `check.py` in the same folder. It needs nothing beyond Python itself, which is free.

```python
import csv
from collections import defaultdict
from decimal import Decimal

totals = defaultdict(Decimal)
debits = credits = Decimal("0")

with open("ledger.csv", newline="") as file:
    for row in csv.DictReader(file):
        debit = Decimal(row["debit"])
        credit = Decimal(row["credit"])
        totals[row["account"]] += debit - credit
        debits += debit
        credits += credit

for account, balance in totals.items():
    print(account, balance)

print("Difference:", debits - credits)
```

Run it with `python check.py`:

```
Rent 15000.00
Bank -17053.75
Office supplies 2080.75
Difference: 27.00
```

It has added up each account and then compared total debits with total credits. The last line should be zero.

## Finding the Tk 27 {data-q="What does it mean when a trial balance difference divides by 9?"}

A difference that divides by 9 often means two digits were swapped, such as 830.25 typed as 803.25.

Here 27 is 3 times 9, so look for a pair of figures that are nearly the same. The last two rows have it.

## One line worth understanding {data-q="Why use Decimal for money in Python?"}

Ordinary decimal numbers in Python can be off by a tiny amount. Type `0.1 + 0.1 + 0.1 - 0.3` and you won't get exactly zero. The [Python documentation](https://docs.python.org/3/library/decimal.html) prefers its decimal module for accounting work that needs exact equality, so the script turns every amount into a `Decimal` before adding it.

## Is Python better than Excel for accounting?

Not for a small, one-off job. Excel is quicker there, and everyone in the office can open the file.

Python pays off when the same steps come round every month: cleaning an export, matching the bank to the cash book, looking for duplicates. You [write the script once](https://www.icaew.com/technical/technology/digital-skills/features-and-articles/why-is-coding-useful-for-accountants) and run it again on new data. It also has no row limit of its own, while an Excel sheet [stops at 1,048,576 rows](https://support.microsoft.com/en-us/excel/excel-specifications-and-limits).

## Where to go next {data-q="How should an accounting student start learning Python?"}

Pick one dull task and learn only what it needs. After that, try pandas, a free library that works with tables. ICAEW's [guide for accountants](https://www.icaew.com/groups-and-networks/communities/data-analytics-community/community-insights-and-announcements/how-to-get-started-with-programming-as-an-accountant) suggests redoing something you already do in Excel.

Keep the original file untouched, check the script against a total you worked out yourself, and never practise on client data. I'm still learning Python too. My [expense tracker](https://github.com/ahnafbarizeenan/python-expense-tracker) is a small project you can read in full.
