import os
import io
import pandas as pd
from fastapi import APIRouter, UploadFile, File, HTTPException, Query, Depends
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

# Import model: prefer absolute package import (helps editor/linters). If that
# fails (running in other contexts), try the correct relative import from the
# `routes` package (one level up to `models`).
try:
    from backend.notavista_backend.src.models.grade import Grade
except Exception:
    try:
        # when package root is src, sibling package is one level up
        from ..models.grade import Grade
    except Exception:
        # Last resort: try the older src-based absolute path
        from src.models.grade import Grade

router = APIRouter()

UPLOAD_FOLDER = '/tmp/uploads'
ALLOWED_EXTENSIONS = {'xlsx'}

# Crear directorio de uploads si no existe
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

def allowed_file(filename: str) -> bool:
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# Dependency para obtener DB session - movido aquí para evitar importación circular
def get_db():
    """Create a short-lived SessionLocal for routes that are imported standalone.

    This avoids importing the application module at import-time and prevents
    circular imports when the code is used as a submodule during tests or
    alternative execution environments.
    """
    from sqlalchemy import create_engine
    from sqlalchemy.orm import sessionmaker

    database_path = '/tmp/app.db'
    DATABASE_URL = f"sqlite:///{database_path}"
    engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/upload")
async def upload_file(file: UploadFile = File(...), db: Session = Depends(get_db)):
    """Endpoint para subir archivo Excel con calificaciones"""
    try:
        # Verificar que se envió un archivo
        if not file.filename:
            raise HTTPException(status_code=400, detail="No se seleccionó ningún archivo")
        
        # Verificar extensión del archivo
        if not allowed_file(file.filename):
            raise HTTPException(status_code=400, detail="Solo se permiten archivos .xlsx")
        
        # Leer archivo Excel con pandas
        try:
            contents = await file.read()
            df = pd.read_excel(io.BytesIO(contents))
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Error al leer archivo Excel: {str(e)}")
        
        # Validar columnas requeridas
        required_columns = ['universidad', 'curso', 'codigo', 'nota']
        missing_columns = [col for col in required_columns if col not in df.columns]
        
        if missing_columns:
            raise HTTPException(
                status_code=400,
                detail=f"Faltan columnas requeridas: {', '.join(missing_columns)}"
            )
        
        # Limpiar datos existentes
        Grade.clear_all(db)
        
        # Procesar filas del Excel
        successful_records = 0
        errors = []
        
        for row_num, (index, row) in enumerate(df.iterrows(), start=2):
            try:
                # Validar datos requeridos
                if pd.isna(row['universidad']) or pd.isna(row['curso']) or pd.isna(row['codigo']) or pd.isna(row['nota']):
                    errors.append(f'Fila {row_num}: Faltan datos requeridos')
                    continue
                
                # Crear nuevo registro
                grade = Grade(
                    universidad=str(row['universidad']).strip(),
                    curso=str(row['curso']).strip(),
                    codigo=str(row['codigo']).strip(),
                    nombre=str(row.get('nombre', '')).strip() if pd.notna(row.get('nombre')) else None,
                    nota=float(row['nota'])
                )
                
                db.add(grade)
                successful_records += 1
                
            except Exception as e:
                errors.append(f'Fila {row_num}: {str(e)}')
        
        # Guardar cambios en la base de datos
        try:
            db.commit()
        except Exception as e:
            db.rollback()
            raise HTTPException(status_code=500, detail=f"Error al guardar en base de datos: {str(e)}")
        
        return JSONResponse(
            content={
                'message': 'Archivo procesado exitosamente',
                'successful_records': successful_records,
                'total_rows': len(df),
                'errors': errors[:10]  # Limitar errores mostrados
            },
            status_code=200
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error interno del servidor: {str(e)}")

@router.get("/nota")
async def get_nota(
    universidad: str = Query(..., description="Nombre de la universidad"),
    curso: str = Query(..., description="Nombre del curso"),
    codigo: str = Query(..., description="Código del estudiante"),
    db: Session = Depends(get_db)
):
    """Endpoint para consultar nota de estudiante"""
    try:
        # Buscar calificación
        grade = Grade.find_by_criteria(db, universidad, curso, codigo)
        
        if not grade:
            raise HTTPException(
                status_code=404,
                detail="Datos no encontrados. Revisa tu código."
            )
        
        return {
            'found': True,
            'universidad': grade.universidad,
            'curso': grade.curso,
            'codigo': grade.codigo,
            'nombre': grade.nombre,
            'nota': grade.nota,
            'message': f'Tu nota para el curso {grade.curso} es: {grade.nota}'
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error interno del servidor: {str(e)}")

@router.get("/universidades")
async def get_universidades(db: Session = Depends(get_db)):
    """Endpoint para obtener lista de universidades"""
    try:
        universidades = Grade.get_universidades(db)
        return {'universidades': universidades}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error interno del servidor: {str(e)}")

@router.get("/cursos")
async def get_cursos(universidad: str = Query(..., description="Nombre de la universidad"), db: Session = Depends(get_db)):
    """Endpoint para obtener cursos por universidad"""
    try:
        cursos = Grade.get_cursos_by_universidad(db, universidad)
        return {'cursos': cursos}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error interno del servidor: {str(e)}")

@router.get("/stats")
async def get_stats(db: Session = Depends(get_db)):
    """Endpoint para obtener estadísticas generales"""
    try:
        total_records = db.query(Grade).count()
        universidades_count = len(Grade.get_universidades(db))
        
        return {
            'total_records': total_records,
            'universidades_count': universidades_count
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error interno del servidor: {str(e)}")

