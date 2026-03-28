import subprocess
import tempfile
import os
from typing import Tuple


LANGUAGE_CONFIG = {
    "python": {"file": "main.py", "cmd": ["python3", "main.py"]},
    # extend for C/C++/Java/JS later
}


def run_in_sandbox(source_code: str, language: str, input_data: str, time_limit=2) -> Tuple[str, str, int]:
    cfg = LANGUAGE_CONFIG.get(language.lower())
    if not cfg:
        return "", "Unsupported language", 1

    with tempfile.TemporaryDirectory() as tmpdir:
        file_path = os.path.join(tmpdir, cfg["file"])
        with open(file_path, "w") as f:
            f.write(source_code)
            
            # Auto-inject runner for Python if solve() is defined
            if language.lower() == "python" and "def solve(" in source_code:
                f.write("\n\n")
                f.write("import sys, json\n")
                f.write("try:\n")
                f.write("    _inp = sys.stdin.read().strip()\n")
                f.write("    if _inp:\n")
                f.write("        _data = json.loads(_inp)\n")
                f.write("        if isinstance(_data, list) and not _inp.startswith('[['):\n")
                f.write("            _res = solve(_data)\n")
                f.write("        elif isinstance(_data, list):\n")
                f.write("            _res = solve(*_data)\n")
                f.write("        elif isinstance(_data, dict):\n")
                f.write("            _res = solve(**_data)\n")
                f.write("        else:\n")
                f.write("            _res = solve(_data)\n")
                f.write("        print(json.dumps(_res) if isinstance(_res, (list, dict, bool)) else _res)\n")
                f.write("except Exception as e:\n")
                f.write("    pass\n")

        try:
            proc = subprocess.run(
                cfg["cmd"],
                input=input_data.encode(),
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                cwd=tmpdir,
                timeout=time_limit,
            )
            return proc.stdout.decode(), proc.stderr.decode(), proc.returncode
        except subprocess.TimeoutExpired:
            return "", "Time Limit Exceeded", 124
