
from fastapi import FastAPI, HTTPException, Query, UploadFile, File, Depends
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import distinct
from sqlalchemy.orm import Session
from .db import SessionLocal, engine, Base
from .models import Grade

app = FastAPI()

# CORS middleware to allow frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@app.post('/api/upload')
async def upload_file(file: UploadFile = File(...), db: Session = Depends(get_db)):
    """Upload an Excel (.xlsx) file and store rows into the sqlite DB used by the API.

    This keeps a single FastAPI app for local testing and Vercel serverless handlers.
    """
    if not file.filename or not file.filename.lower().endswith('.xlsx'):
        raise HTTPException(status_code=400, detail='Solo se permiten archivos .xlsx')

    try:
        contents = await file.read()
        import io
        import pandas as pd
        df = pd.read_excel(io.BytesIO(contents))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f'Error al leer el archivo Excel: {str(e)}')

    required_columns = ['universidad', 'curso', 'codigo', 'nota']
    missing_columns = [col for col in required_columns if col not in df.columns]
    if missing_columns:
        raise HTTPException(status_code=400, detail=f"Faltan columnas requeridas en el Excel: {', '.join(missing_columns)}")

    # Create tables if they do not exist (safe operation)
    Base.metadata.create_all(bind=engine)

    successful_records = 0
    errors = []

    try:
        # Clear existing rows
        Grade.clear_all(db)

        for row_num, (_, row) in enumerate(df.iterrows(), start=2):
            try:
                if pd.isna(row['universidad']) or pd.isna(row['curso']) or pd.isna(row['codigo']) or pd.isna(row['nota']):
                    errors.append(f'Fila {row_num}: Contiene datos requeridos vacíos.')
                    continue

                universidad = str(row['universidad']).strip()
                curso = str(row['curso']).strip()
                codigo = str(row['codigo']).strip()
                nombre = str(row.get('nombre', '')).strip() if pd.notna(row.get('nombre')) else None
                nota = float(row['nota'])

                grade = Grade(
                    universidad=universidad,
                    curso=curso,
                    codigo=codigo,
                    nombre=nombre,
                    nota=nota,
                )
                db.add(grade)
                successful_records += 1
            except Exception as e:
                errors.append(f'Fila {row_num}: {str(e)}')

        db.commit()

        return {
            'message': 'Archivo procesado exitosamente',
            'successful_records': successful_records,
            'inserted': successful_records,
            'total_rows': len(df),
            'errors': errors[:20]
        }

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f'Error interno del servidor: {str(e)}')

@app.get("/api/universidades")
def get_universidades(db: Session = Depends(get_db)):
    result = db.query(distinct(Grade.universidad)).all()
    universidades = [r[0] for r in result]
    return {"universidades": universidades}

@app.get("/api/cursos")
def get_cursos(universidad: str = Query(...), db: Session = Depends(get_db)):
    result = db.query(distinct(Grade.curso)).filter(Grade.universidad == universidad).all()
    cursos = [r[0] for r in result]
    return {"cursos": cursos}

@app.get("/api/nota")
def get_nota(universidad: str = Query(...), curso: str = Query(...), codigo: str = Query(...), db: Session = Depends(get_db)):
    row = Grade.find_by_criteria(db, universidad, curso, codigo)

    if not row:
        return JSONResponse(content={"error": "Datos no encontrados. Revisa tu código.", "found": False}, status_code=404)

    return {
        "found": True,
        "universidad": row.universidad,
        "curso": row.curso,
        "codigo": row.codigo,
        "nombre": row.nombre,
        "nota": row.nota,
        "message": f'Tu nota para el curso {row.curso} es: {row.nota}'
    }

@app.get("/api/stats")
def get_stats(db: Session = Depends(get_db)):
    total_records = db.query(Grade).count()
    universidades_count = db.query(distinct(Grade.universidad)).count()
    return {
        "total_records": total_records,
        "universidades_count": universidades_count
    }

# This is the main entry point for Vercel
handler = app
