import importlib
import traceback
import sys
import os

# Ensure the current working directory (where we run the script) is on sys.path
# so that importing top-level modules from the project directory works.
cwd = os.getcwd()
if cwd not in sys.path:
    sys.path.insert(0, cwd)

try:
    importlib.import_module('app')
    print('imported app OK')
except Exception:
    traceback.print_exc()
    sys.exit(1)
