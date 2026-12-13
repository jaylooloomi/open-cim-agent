import subprocess, sys, tempfile, shutil, json
from pathlib import Path
for changes, expected in [({'allowance':0},11),({'length':950},0),({},13)]:
    with tempfile.TemporaryDirectory() as folder:
        root=Path(folder)
        for name in ['run.py','view.html','three.min.js']:
            shutil.copy(name,root)
        (root/'phone.json').write_text(json.dumps(json.loads(Path('phone.json').read_text())|changes))
        result=subprocess.run([sys.executable,'run.py'],cwd=root,capture_output=True,text=True)
        if expected:
            assert result.returncode==0,result.stderr
            report=json.loads((root/'out/report.json').read_text())
            assert len(report['events'])==expected and not report['release']
        else:
            assert result.returncode and 'envelope exceeded' in result.stderr
        print(changes,'OK')
