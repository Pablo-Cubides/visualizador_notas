import os
import sys
from importlib import import_module


def run():
    # Ensure workspace root is on sys.path
    root = os.path.dirname(os.path.dirname(__file__))
    if root not in sys.path:
        sys.path.insert(0, root)

    mod = import_module('api.universidades')
    app = mod.app
    client = app.test_client()
    r = client.get('/api/universidades')
    print('status', r.status_code)
    print('body', r.get_data(as_text=True))

if __name__ == '__main__':
    run()
