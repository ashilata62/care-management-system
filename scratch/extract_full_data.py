import os
import openpyxl
import docx
import json

req_dir = "today requirement"
output_dir = os.path.join("public", "data")
os.makedirs(output_dir, exist_ok=True)

files = os.listdir(req_dir)

for f in files:
    file_path = os.path.join(req_dir, f)
    if not os.path.isfile(file_path):
        continue
    
    print(f"Extracting full data for {f}...")
    doc_data = {"filename": f, "sheets": []}
    
    if f.endswith(".xlsx"):
        doc_data["type"] = "xlsx"
        try:
            wb = openpyxl.load_workbook(file_path, data_only=True)
            doc_data["sheetNames"] = wb.sheetnames
            sheets_content = {}
            for name in wb.sheetnames:
                ws = wb[name]
                rows = []
                max_r = min(ws.max_row, 120) if ws.max_row else 120
                max_c = min(ws.max_column, 40) if ws.max_column else 40
                for r_idx in range(1, max_r + 1):
                    row_vals = []
                    for c_idx in range(1, max_c + 1):
                        cell = ws.cell(row=r_idx, column=c_idx)
                        val = cell.value
                        row_vals.append(str(val) if val is not None else "")
                    # Stop if we hit 10 consecutive empty rows
                    rows.append(row_vals)
                
                # Trim empty rows at the end
                while rows and all(val == "" for val in rows[-1]):
                    rows.pop()
                    
                # Trim empty columns at the end for each row
                if rows:
                    max_cols = max(len(r) for r in rows)
                    non_empty_cols = 0
                    for c_idx in range(max_cols):
                        col_has_val = any(r[c_idx] != "" for r in rows if c_idx < len(r))
                        if col_has_val:
                            non_empty_cols = c_idx + 1
                    rows = [r[:non_empty_cols] for r in rows]
                    
                sheets_content[name] = rows
            doc_data["data"] = sheets_content
        except Exception as e:
            doc_data["error"] = str(e)
            
    elif f.endswith(".docx"):
        doc_data["type"] = "docx"
        try:
            doc = docx.Document(file_path)
            paragraphs = [p.text for p in doc.paragraphs]
            tables = []
            for t_idx, t in enumerate(doc.tables):
                table_rows = []
                for r in t.rows:
                    table_rows.append([cell.text.strip() for cell in r.cells])
                tables.append({"table_index": t_idx, "rows": table_rows})
            doc_data["data"] = {
                "paragraphs": paragraphs,
                "tables": tables
            }
        except Exception as e:
            doc_data["error"] = str(e)
            
    # Save individual JSON file
    out_name = f.replace(" ", "_").replace("&", "and") + ".json"
    out_path = os.path.join(output_dir, out_name)
    with open(out_path, "w", encoding="utf-8") as out:
        json.dump(doc_data, out, indent=2)
    print(f"Saved to {out_path}")

print("All files processed and saved in public/data/")
