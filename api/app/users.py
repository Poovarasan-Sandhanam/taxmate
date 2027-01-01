from uuid import UUID

from psycopg import Connection
from psycopg.rows import class_row
from pydantic import BaseModel


class User(BaseModel):
    id: UUID
    email: str


def get_user(connection: Connection, user_id: UUID) -> User | None:
    with connection.cursor(row_factory=class_row(User)) as cursor:
        cursor.execute("select id, email from public.users where id = %s", (user_id,))
        return cursor.fetchone()
