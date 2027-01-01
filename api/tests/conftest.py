import os
from collections.abc import Iterator

import pytest
from psycopg import Connection
from psycopg.conninfo import conninfo_to_dict
from psycopg_pool import ConnectionPool

from app.db import create_pool


@pytest.fixture(scope="session")
def pool() -> Iterator[ConnectionPool]:
    database_url = os.environ["DATABASE_URL"]
    # The tests write rows, so never let them run against a real database.
    assert conninfo_to_dict(database_url)["host"] in ("127.0.0.1", "localhost")
    with create_pool(database_url) as pool:
        yield pool


@pytest.fixture
def connection(pool: ConnectionPool) -> Iterator[Connection]:
    """A connection whose changes are undone after each test."""
    with pool.connection() as connection:
        yield connection
        connection.rollback()
