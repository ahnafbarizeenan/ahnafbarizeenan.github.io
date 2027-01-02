---
description: Python for accounting and finance, explained for beginners: what it's used for, how it compares with Excel, and a first script that finds a ledger error.
seo_title: Python for Accounting and Finance: How to Start
---
# Python for Accounting and Finance: What It Does and How to Start

*A first script for accounting students, with a small ledger you can copy. This story was written with the assistance of AI.*

Python for accounting and finance means writing short scripts to do repeat work, such as adding up accounts, matching records and checking for errors. It's free, and it's most useful when you do the same task every month or the file is too big for Excel.

I'm a CA student in Dhaka and I'm learning Python myself. This is the kind of first exercise I'd give another beginner.

## What can accountants use Python for?

Mostly for work that follows the same steps each time:

- cleaning a messy export from an accounting system
- adding up a ledger by account
- matching two lists, such as bank and cash book
- looking for duplicates or missing entries
- running the same report again with new data

ICAEW, the chartered accountants' body for England and Wales, [makes a similar case](https://www.icaew.com/technical/technology/digital-skills/features-and-articles/why-is-coding-useful-for-accountants). Once a script is written, you can run it again with fresh data and skip the rebuilding.

## Is Python better than Excel for accounting?

No, they're good at different things. Excel is quicker for a small, one-off job, and everyone in the office can open the file.

Python helps when the steps repeat, because the script is a written record of what you did. It also has no row limit of its own, while an Excel sheet [stops at 1,048,576 rows](https://support.microsoft.com/en-us/excel/excel-specifications-and-limits).

## How do you write a first Python script for accounting?

Start with a small file you can check by hand. Save this as `ledger.csv`:

```
date,account,debit,credit
2026-12-01,Rent,15000.00,0
2026-12-01,Bank,0,15000.00
2026-12-05,Office supplies,1250.50,0
2026-12-05,Bank,0,1250.50
2026-12-20,Office supplies,830.25,0
2026-12-20,Bank,0,803.25
```

Then save this as `check.py` in the same folder:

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

Run it with `python check.py`. It adds up each account, then compares total debits with total credits. You should see this:

```
Rent 15000.00
Bank -17053.75
Office supplies 2080.75
Difference: 27.00
```

The difference should be zero. Look at the last two lines of the ledger: 830.25 was typed as 803.25. Two digits were swapped, which is an easy mistake to make when you type figures by hand.

A difference that divides by 9 often points to swapped digits, and 27 does.

## Why use Decimal for money in Python?

Because ordinary decimal numbers in Python can be off by a tiny amount. Try `0.1 + 0.1 + 0.1 - 0.3` and you won't get exactly zero.

The [Python documentation](https://docs.python.org/3/library/decimal.html) says its decimal module is preferred for accounting work that needs exact equality. That's why the script turns every amount into a `Decimal` before adding it.

## Do you need pandas to use Python in finance?

Not for your first script. The one above only uses tools that come with Python.

Learn pandas next. It's a free library that works with tables, so it will feel familiar if you know Excel. ICAEW's [guide for accountants](https://www.icaew.com/groups-and-networks/communities/data-analytics-community/community-insights-and-announcements/how-to-get-started-with-programming-as-an-accountant) suggests practising on CSV files and redoing something you already do in Excel.

## How should an accounting student start learning Python?

Pick one dull task and write a script for it. Learn only what that task needs: opening a file, looping through rows, adding numbers, and printing a result. After that, change something and see what breaks.

Two habits will save you trouble. Keep the original file untouched and write results to a new one. And check the script's answer against a total you worked out yourself.

Don't practise on client data. Make up a list, as I did here, or use your own spending. My own practice project is a small [expense tracker in Python](https://github.com/ahnafbarizeenan/python-expense-tracker), and you can read the code.

*I'm Ahnaf Bari Zeenan, a Chartered Accountancy student at ICAB and an article student in Dhaka, Bangladesh. My projects are on [my portfolio](https://ahnafbarizeenan.github.io/).*
