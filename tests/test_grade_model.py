import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Import model using package path; conftest.py ensures repo root is on sys.path
from backend.notavista_backend.src.models.grade import Base, Grade


@pytest.fixture
def session():
    engine = create_engine('sqlite:///:memory:', echo=False)
    Session = sessionmaker(bind=engine)
    Base.metadata.create_all(engine)
    sess = Session()
    yield sess
    sess.close()
    Base.metadata.drop_all(engine)


def test_insert_and_find(session):
    g = Grade('U A', 'Curso X', 'C001', 'Alumno', 4.2)
    session.add(g)
    session.commit()

    found = Grade.find_by_criteria(session, 'U A', 'Curso X', 'C001')
    assert found is not None
    assert found.nombre == 'Alumno'
    assert abs(found.nota - 4.2) < 1e-6


def test_get_universidades_and_cursos(session):
    session.add_all([
        Grade('U A', 'Mat', 'A1', 'X', 3.0),
        Grade('U B', 'Hist', 'A2', 'Y', 4.0),
        Grade('U A', 'Fis', 'A3', 'Z', 5.0),
    ])
    session.commit()

    unis = Grade.get_universidades(session)
    assert set(unis) == {'U A', 'U B'}

    cursos = Grade.get_cursos_by_universidad(session, 'U A')
    assert set(cursos) == {'Mat', 'Fis'}


def test_clear_all(session):
    session.add(Grade('U', 'C', 'X', 'N', 5.0))
    session.commit()
    Grade.clear_all(session)
    assert session.query(Grade).count() == 0
