import os
from pathlib import Path
from urllib.parse import urlparse
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker


def get_database_url():
    db_path = os.environ.get('DATABASE_PATH', '/tmp/app.db')
    # If a full DATABASE_URL is provided, prefer it
    env_url = os.environ.get('DATABASE_URL')
    if env_url:
        # clean whitespace/newlines
        env_url = env_url.strip()
        # If someone passed file:./dev.db or similar, normalize to sqlite URL
        try:
            parsed = urlparse(env_url)
            if parsed.scheme == 'file':
                path = parsed.path or parsed.netloc
                sqlite_path = Path(path).expanduser().resolve()
                return f'sqlite:///{sqlite_path}'
            # if it looks like a plain filesystem path (no scheme), convert
            if parsed.scheme == '':
                p = Path(env_url)
                if p.exists() or env_url.startswith('.') or env_url.startswith('/') or '\\' in env_url:
                    sqlite_path = p.expanduser().resolve()
                    return f'sqlite:///{sqlite_path}'

            return env_url
        except Exception:
            # fall through to using db_path
            pass

    # Normalize file paths to sqlite URLs using DATABASE_PATH
    try:
        p = Path(db_path)
        p.parent.mkdir(parents=True, exist_ok=True)
        return f'sqlite:///{p}'
    except Exception:
        return 'sqlite:////tmp/app.db'


DATABASE_URL = get_database_url()
ENGINE_KWARGS = {'connect_args': {"check_same_thread": False}} if 'sqlite' in DATABASE_URL else {}
engine = create_engine(DATABASE_URL, **ENGINE_KWARGS, future=True)

SessionLocal = sessionmaker(bind=engine, autoflush=False, future=True)
Base = declarative_base()


def get_session():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
