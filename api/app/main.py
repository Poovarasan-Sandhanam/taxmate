from typing import Literal

from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="TaxMate API")


class Health(BaseModel):
    status: Literal["ok"]


@app.get("/health")
def health() -> Health:
    """Say that the API process is running. This does not check the database."""
    return Health(status="ok")
