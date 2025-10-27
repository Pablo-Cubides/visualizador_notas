from sqlalchemy import Column, Integer, String, Float, Index, distinct
from sqlalchemy.orm import declarative_base

Base = declarative_base()


class Grade(Base):
    __tablename__ = 'grades'

    id = Column(Integer, primary_key=True)
    universidad = Column(String(200), nullable=False)
    curso = Column(String(200), nullable=False)
    codigo = Column(String(50), nullable=False)
    nombre = Column(String(200), nullable=True)
    nota = Column(Float, nullable=False)

    __table_args__ = (
        Index('idx_universidad_curso_codigo', 'universidad', 'curso', 'codigo'),
    )

    def __init__(self, universidad, curso, codigo, nombre, nota):
        self.universidad = universidad
        self.curso = curso
        self.codigo = codigo
        self.nombre = nombre
        self.nota = nota

    def to_dict(self):
        return {
            'id': self.id,
            'universidad': self.universidad,
            'curso': self.curso,
            'codigo': self.codigo,
            'nombre': self.nombre,
            'nota': self.nota,
        }

    @classmethod
    def get_universidades(cls, session):
        result = session.query(distinct(cls.universidad)).all()
        return [row[0] for row in result]

    @classmethod
    def get_cursos_by_universidad(cls, session, universidad):
        result = session.query(distinct(cls.curso)).filter(cls.universidad == universidad).all()
        return [row[0] for row in result]

    @classmethod
    def find_by_criteria(cls, session, universidad, curso, codigo):
        return session.query(cls).filter(
            cls.universidad == universidad,
            cls.curso == curso,
            cls.codigo == codigo
        ).first()

    @classmethod
    def clear_all(cls, session):
        session.query(cls).delete()
        session.commit()

