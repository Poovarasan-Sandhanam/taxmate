from uuid import UUID, uuid4

import pytest
from psycopg import Connection, sql
from psycopg.errors import InsufficientPrivilege

from app.users import User, get_user


def create_account(connection: Connection, email: str) -> UUID:
    """Add an account the way Supabase Auth does, by inserting into auth.users."""
    user_id = uuid4()
    connection.execute(
        "insert into auth.users (id, email) values (%s, %s)", (user_id, email)
    )
    return user_id


def test_new_account_gets_a_users_row(connection: Connection) -> None:
    user_id = create_account(connection, "a@example.com")

    assert get_user(connection, user_id) == User(id=user_id, email="a@example.com")


def test_each_id_returns_only_its_own_user(connection: Connection) -> None:
    first = create_account(connection, "first@example.com")
    second = create_account(connection, "second@example.com")

    assert get_user(connection, first) == User(id=first, email="first@example.com")
    assert get_user(connection, second) == User(id=second, email="second@example.com")


def test_unknown_id_returns_none(connection: Connection) -> None:
    create_account(connection, "a@example.com")

    assert get_user(connection, uuid4()) is None


def test_deleting_the_account_deletes_the_users_row(connection: Connection) -> None:
    user_id = create_account(connection, "a@example.com")

    connection.execute("delete from auth.users where id = %s", (user_id,))

    assert get_user(connection, user_id) is None


@pytest.mark.parametrize("role", ["anon", "authenticated"])
@pytest.mark.parametrize(
    "statement",
    [
        "select * from public.users",
        "update public.users set email = 'changed@example.com'",
        "delete from public.users",
        "truncate public.users",
    ],
)
def test_public_roles_have_no_access(
    connection: Connection, role: str, statement: str
) -> None:
    connection.execute(sql.SQL("set local role {}").format(sql.Identifier(role)))

    with pytest.raises(InsufficientPrivilege):
        connection.execute(sql.SQL(statement))


def test_every_table_has_row_level_security_and_no_policies(
    connection: Connection,
) -> None:
    """Covers tables added later too, so a new one can't be left open by mistake."""
    tables = connection.execute(
        """
        select relname, relrowsecurity,
               (select count(*) from pg_policy where polrelid = pg_class.oid)
        from pg_class
        where relnamespace = 'public'::regnamespace and relkind in ('r', 'p')
        """
    ).fetchall()

    assert tables
    assert [t for t in tables if t[1:] != (True, 0)] == []
