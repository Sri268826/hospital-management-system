import zipfile
import xml.etree.ElementTree as ET
import sys

def extract_text_from_docx(doc_path):
    try:
        with zipfile.ZipFile(doc_path) as docx:
            xml_content = docx.read('word/document.xml')
        tree = ET.fromstring(xml_content)
        namespaces = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
        text_elements = tree.findall('.//w:t', namespaces)
        return '\n'.join([e.text or '' for e in text_elements])
    except Exception as e:
        return str(e)

if __name__ == "__main__":
    text = extract_text_from_docx(sys.argv[1])
    with open("temp_checkpoints.txt", "w", encoding="utf-8") as f:
        f.write(text)
