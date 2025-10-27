import sys
import os
import traceback

print('CWD=', os.getcwd())
print('sys.path (first 10 entries):')
for p in sys.path[:10]:
    print('  ', p)

try:
    import backend.notavista_backend.src.models.grade as grade_mod
    print('Imported module:', grade_mod)
    print('Grade class:', getattr(grade_mod, 'Grade', None))
except Exception:
    print('Import failed:')
    traceback.print_exc()
