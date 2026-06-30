import docx
import openpyxl
import os
import json

doc_dir = "document_information"

print("--- READING swan training matrix2.xlsx ---")
xlsx_path = os.path.join(doc_dir, "swan training matrix2.xlsx")
if os.path.exists(xlsx_path):
    try:
        wb = openpyxl.load_workbook(xlsx_path, read_only=True)
        print("Sheets in xlsx:", wb.sheetnames)
        for name in wb.sheetnames:
            print(f"\nSheet: {name}")
            ws = wb[name]
            # Print first 20 rows
            for i, row in enumerate(ws.iter_rows(values_only=True)):
                if i > 25:
                    break
                print(f"Row {i}: {row}")
    except Exception as e:
        print("Error reading xlsx:", e)
else:
    print("swan training matrix2.xlsx does not exist")

print("\n--- READING TRAINING DONE BY STAFFS.docx ---")
docx_path = os.path.join(doc_dir, "TRAINING DONE BY STAFFS.docx")
if os.path.exists(docx_path):
    try:
        doc = docx.Document(docx_path)
        print(f"Number of paragraphs: {len(doc.paragraphs)}")
        # Print first 50 paragraphs
        for i, p in enumerate(doc.paragraphs[:50]):
            if p.text.strip():
                print(f"P {i}: {p.text}")
        print("\nTables in docx:")
        for t_idx, t in enumerate(doc.tables):
            print(f"\nTable {t_idx} (rows: {len(t.rows)}, cols: {len(t.columns)})")
            for r_idx, r in enumerate(t.rows[:20]):
                row_vals = [cell.text.strip() for cell in r.cells]
                print(f"Row {r_idx}: {row_vals}")
    except Exception as e:
        print("Error reading docx:", e)
else:
    print("TRAINING DONE BY STAFFS.docx does not exist")
