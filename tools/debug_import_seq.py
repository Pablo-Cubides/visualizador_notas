import sys
import traceback

print('sys.path[0]=', sys.path[0])
try:
    import api.db as adb
    print('api.db loaded from', adb.__file__)
except Exception:
    print('Failed importing api.db:')
    traceback.print_exc()

try:
    import api.index as aidx
    print('api.index loaded from', aidx.__file__)
except Exception:
    print('Failed importing api.index:')
    traceback.print_exc()
