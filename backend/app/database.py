import os
from threading import Lock

from sqlalchemy import create_engine
from sqlalchemy.engine import make_url
from sqlalchemy.orm import DeclarativeBase, sessionmaker
from sqlalchemy.pool import NullPool


def _resolve_database_url() -> str:
    raw = (
        os.getenv("DATABASE_URL")
        or os.getenv("POSTGRES_URL")
        or os.getenv("POSTGRES_PRISMA_URL")
        or "mysql+pymysql://weather:weather@localhost:3307/isobar"
    ).strip()
    if raw.startswith("postgres://"):
        raw = "postgresql://" + raw[len("postgres://") :]
    driver = make_url(raw).drivername
    if not (driver.startswith("mysql+pymysql") or driver.startswith("postgresql")):
        raise RuntimeError(
            "DATABASE_URL must use MySQL (mysql+pymysql://) or PostgreSQL (postgresql://)."
        )
    return raw


DATABASE_URL = _resolve_database_url()
IS_SERVERLESS = bool(os.getenv("VERCEL"))

engine_kwargs: dict = {"pool_pre_ping": True}
if IS_SERVERLESS:
    engine_kwargs["poolclass"] = NullPool
else:
    engine_kwargs["pool_recycle"] = 1800

engine = create_engine(DATABASE_URL, **engine_kwargs)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


class Base(DeclarativeBase):
    pass


_schema_lock = Lock()
_schema_initialized = False


def ensure_schema() -> None:
    global _schema_initialized
    if _schema_initialized:
        return
    with _schema_lock:
        if _schema_initialized:
            return
        from . import models  # noqa: F401

        Base.metadata.create_all(bind=engine)
        _schema_initialized = True


def get_db():
    ensure_schema()
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
