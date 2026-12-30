"""Usage: python tracker.py add 250 food   |   python tracker.py list"""
import csv, datetime, pathlib, sys

FILE = pathlib.Path(__file__).with_name("expenses.csv")

def main(args):
    if len(args) == 3 and args[0] == "add":
        try:
            amount = float(args[1])
        except ValueError:
            sys.exit("Amount must be a number.")
        with FILE.open("a", newline="", encoding="utf-8") as f:
            csv.writer(f).writerow([datetime.date.today(), f"{amount:.2f}", args[2]])
        print("Saved.")
    elif args == ["list"]:
        rows = list(csv.reader(FILE.open(encoding="utf-8"))) if FILE.exists() else []
        for row in rows:
            print(*row, sep="  ")
        print(f"Total: {sum(float(r[1]) for r in rows):.2f}")
    else:
        print(__doc__)

if __name__ == "__main__":
    main(sys.argv[1:])
