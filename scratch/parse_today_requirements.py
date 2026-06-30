import os
import openpyxl
import docx
import json

req_dir = "today requirement"
files = os.listdir(req_dir)
summary = {}

for f in files:
    file_path = os.path.join(req_dir, f)
    if not os.path.isfile(file_path):
        continue
    
    print(f"Analyzing {f}...")
    file_summary = {"filename": f, "type": "unknown"}
    
    if f.endswith(".xlsx"):
        file_summary["type"] = "xlsx"
        try:
            wb = openpyxl.load_workbook(file_path, read_only=True)
            file_summary["sheets"] = wb.sheetnames
            sheets_data = {}
            for name in wb.sheetnames[:3]: # Limit to first 3 sheets for summary
                ws = wb[name]
                rows = []
                for i, row in enumerate(ws.iter_rows(values_only=True)):
                    if i > 15: # First 15 rows
                        break
                    # Clean None values for clean print
                    cleaned_row = [str(x) if x is not None else "" for x in row]
                    rows.append(cleaned_row)
                sheets_data[name] = rows
            file_summary["sample_data"] = sheets_data
        except Exception as e:
            file_summary["error"] = str(e)
            
    elif f.endswith(".docx"):
        file_summary["type"] = "docx"
        try:
            doc = docx.Document(file_path)
            paragraphs = [p.text for p in doc.paragraphs if p.text.strip()][:30] # First 30 paras
            tables = []
            for t_idx, t in enumerate(doc.tables[:3]):
                table_rows = []
                for r in t.rows[:10]:
                    table_rows.append([cell.text.strip() for cell in r.cells])
                tables.append({"table_index": t_idx, "rows": table_rows})
            file_summary["sample_data"] = {
                "paragraphs": paragraphs,
                "tables": tables
            }
        except Exception as e:
            file_summary["error"] = str(e)
            
    summary[f] = file_summary

# Save summary to JSON for easy viewing/loading
with open("scratch/today_req_summary.json", "w", encoding="utf-8") as out:
    json.dump(summary, out, indent=2)

print("Done! Summary written to scratch/today_req_summary.json")
