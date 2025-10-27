from sqlalchemy import Column, Integer, String, Float, Index
from .db import Base


class Grade(Base):
    __tablename__ = 'grades'

    id = Column(Integer, primary_key=True, index=True)
    universidad = Column(String(200), nullable=False)
    curso = Column(String(200), nullable=False)
    codigo = Column(String(50), nullable=False)
    nombre = Column(String(200), nullable=True)
    nota = Column(Float, nullable=False)

    __table_args__ = (
        Index('idx_universidad_curso_codigo', 'universidad', 'curso', 'codigo'),
    )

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
    def clear_all(cls, session):
        session.query(cls).delete()
        session.commit()

    @classmethod
    def get_universidades(cls, session):
        from sqlalchemy import distinct
        result = session.query(distinct(cls.universidad)).all()
        return [r[0] for r in result]

    @classmethod
    def get_cursos_by_universidad(cls, session, universidad):
        from sqlalchemy import distinct
        result = session.query(distinct(cls.curso)).filter(cls.universidad == universidad).all()
        return [r[0] for r in result]

    @classmethod
    def find_by_criteria(cls, session, universidad, curso, codigo):
        return session.query(cls).filter(
            cls.universidad == universidad,
            cls.curso == curso,
            cls.codigo == codigo
        ).first()
