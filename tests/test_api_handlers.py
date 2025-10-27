import pandas as pd
from fastapi.testclient import TestClient
from api.index import app

client = TestClient(app)


def test_universidades_empty():
    r = client.get('/api/universidades')
    assert r.status_code == 200
    data = r.json()
    assert 'universidades' in data


def test_cursos_missing_param():
    r = client.get('/api/cursos')
    assert r.status_code == 422  # FastAPI validation error


def test_nota_missing_params():
    r = client.get('/api/nota')
    assert r.status_code == 422  # FastAPI validation error


def test_stats_ok():
    r = client.get('/api/stats')
    assert r.status_code == 200
    data = r.json()
    assert 'total_records' in data and 'universidades_count' in data


def test_upload_and_query(tmp_path):
    # build a small DataFrame and post as file
    df = pd.DataFrame([
        {'universidad': 'U1', 'curso': 'C1', 'codigo': 'A1', 'nota': 4.5}
    ])

    excel_path = tmp_path / 'test.xlsx'
    df.to_excel(excel_path, index=False)

    with open(excel_path, 'rb') as f:
        r = client.post('/api/upload', files={'file': ('test.xlsx', f, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')})
        assert r.status_code == 200
        body = r.json()
        assert body.get('inserted', 0) >= 1
