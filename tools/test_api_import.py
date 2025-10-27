import sys
import os
import traceback

print('CWD:', os.getcwd())
print('sys.path:')
for p in sys.path[:10]:
    print('  ', p)

try:
    import api
    print('Imported api package from', getattr(api, '__file__', getattr(api, '__path__', None)))
except Exception:
    print('Failed importing api:')
    traceback.print_exc()

try:
    import api.db
    print('Imported api.db from', api.db.__file__)
except Exception:
    print('Failed importing api.db:')
    traceback.print_exc()
