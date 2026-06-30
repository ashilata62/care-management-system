import docx
import os

docx_path = os.path.join("document_information", "TRAINING DONE BY STAFFS.docx")
doc = docx.Document(docx_path)
with open("scratch/docx_content.txt", "w", encoding="utf-8") as f:
    for i, p in enumerate(doc.paragraphs):
        text = p.text.strip()
        if text:
            f.write(f"P {i}: {text}\n")
print("Done writing docx content to scratch/docx_content.txt")
