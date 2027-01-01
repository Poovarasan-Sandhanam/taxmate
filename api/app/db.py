from psycopg_pool import ConnectionPool


def create_pool(database_url: str) -> ConnectionPool:
    """Make a pool of reusable connections. It opens when used in a `with` block."""
    return ConnectionPool(database_url, min_size=1, max_size=5, timeout=5, open=False)
