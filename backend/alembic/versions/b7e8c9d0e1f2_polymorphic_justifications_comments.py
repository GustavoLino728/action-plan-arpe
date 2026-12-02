"""polymorphic justifications and comments + accept_email on users

Revision ID: b7e8c9d0e1f2
Revises: a6d6295c64c4
Create Date: 2026-12-01 12:00:00.000000

Migra:
- delay_justifications -> justifications (com parent_type/parent_id)
- step_comments -> comments (com parent_type/parent_id)
- users.accept_email (BOOL NOT NULL DEFAULT true)
- 4 triggers de cascade para justifications/comments em action_plan_steps e key_results
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


revision: str = "b7e8c9d0e1f2"
down_revision: Union[str, Sequence[str], None] = "a6d6295c64c4"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


# ────────────────────────── UPGRADE ──────────────────────────

def upgrade():
    # 1. Renomear tabelas
    op.rename_table("delay_justifications", "justifications")
    op.rename_table("step_comments", "comments")

    # 2. Criar enums de parent_type
    justif_parent = postgresql.ENUM(
        "step", "kr",
        name="justification_parent_type",
        create_type=False,
    )
    justif_parent.create(op.get_bind(), checkfirst=True)

    comment_parent = postgresql.ENUM(
        "step", "kr",
        name="comment_parent_type",
        create_type=False,
    )
    comment_parent.create(op.get_bind(), checkfirst=True)

    # 3. Adicionar colunas parent_* (nullable inicialmente)
    op.add_column(
        "justifications",
        sa.Column("parent_type", justif_parent, nullable=True),
    )
    op.add_column(
        "justifications",
        sa.Column("parent_id", postgresql.UUID(as_uuid=True), nullable=True),
    )
    op.add_column(
        "comments",
        sa.Column("parent_type", comment_parent, nullable=True),
    )
    op.add_column(
        "comments",
        sa.Column("parent_id", postgresql.UUID(as_uuid=True), nullable=True),
    )

    # 4. Migrar dados existentes (todos são 'step')
    op.execute(
        "UPDATE justifications SET parent_type = 'step', parent_id = step_id "
        "WHERE step_id IS NOT NULL"
    )
    op.execute(
        "UPDATE comments SET parent_type = 'step', parent_id = step_id "
        "WHERE step_id IS NOT NULL"
    )

    # 5. Tornar NOT NULL
    op.alter_column("justifications", "parent_type", nullable=False)
    op.alter_column("justifications", "parent_id", nullable=False)
    op.alter_column("comments", "parent_type", nullable=False)
    op.alter_column("comments", "parent_id", nullable=False)

    # 6. Dropar FKs e colunas antigas (step_id)
    # PostgreSQL nomeia FKs como <table>_<column>_fkey por padrão
    op.drop_constraint(
        "delay_justifications_step_id_fkey", "justifications", type_="foreignkey"
    )
    op.drop_column("justifications", "step_id")

    op.drop_constraint(
        "step_comments_step_id_fkey", "comments", type_="foreignkey"
    )
    op.drop_column("comments", "step_id")

    # 7. Índices para queries polimórficas
    op.create_index(
        "ix_justifications_parent", "justifications",
        ["parent_type", "parent_id"],
    )
    op.create_index(
        "ix_comments_parent", "comments",
        ["parent_type", "parent_id"],
    )

    # 8. users.accept_email (default true para não quebrar usuários existentes)
    op.add_column(
        "users",
        sa.Column(
            "accept_email",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("true"),
        ),
    )

    # 9. Triggers de cascade (compensam a perda da FK polimórfica)
    #
    # 9.1 — justifications em action_plan_steps
    op.execute(
        """
        CREATE OR REPLACE FUNCTION fn_cascade_justifications_step()
        RETURNS TRIGGER AS $$
        BEGIN
          DELETE FROM justifications
           WHERE parent_type = 'step' AND parent_id = OLD.id;
          RETURN OLD;
        END;
        $$ LANGUAGE plpgsql;
        """
    )
    op.execute(
        """
        CREATE TRIGGER trg_cascade_justifications_step
        AFTER DELETE ON action_plan_steps
        FOR EACH ROW EXECUTE FUNCTION fn_cascade_justifications_step();
        """
    )

    # 9.2 — comments em action_plan_steps
    op.execute(
        """
        CREATE OR REPLACE FUNCTION fn_cascade_comments_step()
        RETURNS TRIGGER AS $$
        BEGIN
          DELETE FROM comments
           WHERE parent_type = 'step' AND parent_id = OLD.id;
          RETURN OLD;
        END;
        $$ LANGUAGE plpgsql;
        """
    )
    op.execute(
        """
        CREATE TRIGGER trg_cascade_comments_step
        AFTER DELETE ON action_plan_steps
        FOR EACH ROW EXECUTE FUNCTION fn_cascade_comments_step();
        """
    )

    # 9.3 — justifications em key_results
    op.execute(
        """
        CREATE OR REPLACE FUNCTION fn_cascade_justifications_kr()
        RETURNS TRIGGER AS $$
        BEGIN
          DELETE FROM justifications
           WHERE parent_type = 'kr' AND parent_id = OLD.id;
          RETURN OLD;
        END;
        $$ LANGUAGE plpgsql;
        """
    )
    op.execute(
        """
        CREATE TRIGGER trg_cascade_justifications_kr
        AFTER DELETE ON key_results
        FOR EACH ROW EXECUTE FUNCTION fn_cascade_justifications_kr();
        """
    )

    # 9.4 — comments em key_results
    op.execute(
        """
        CREATE OR REPLACE FUNCTION fn_cascade_comments_kr()
        RETURNS TRIGGER AS $$
        BEGIN
          DELETE FROM comments
           WHERE parent_type = 'kr' AND parent_id = OLD.id;
          RETURN OLD;
        END;
        $$ LANGUAGE plpgsql;
        """
    )
    op.execute(
        """
        CREATE TRIGGER trg_cascade_comments_kr
        AFTER DELETE ON key_results
        FOR EACH ROW EXECUTE FUNCTION fn_cascade_comments_kr();
        """
    )


# ────────────────────────── DOWNGRADE ──────────────────────────

def downgrade():
    # ⚠️ AVISO: registros com parent_type='kr' serão PERDIDOS no downgrade
    # (a versão antiga não tem coluna para armazená-los).
    # Aceitável em janela curta de rollback antes de qualquer KR justificado.

    # 1. Dropar triggers e funções
    op.execute("DROP TRIGGER IF EXISTS trg_cascade_comments_kr ON key_results")
    op.execute("DROP FUNCTION IF EXISTS fn_cascade_comments_kr()")

    op.execute("DROP TRIGGER IF EXISTS trg_cascade_justifications_kr ON key_results")
    op.execute("DROP FUNCTION IF EXISTS fn_cascade_justifications_kr()")

    op.execute("DROP TRIGGER IF EXISTS trg_cascade_comments_step ON action_plan_steps")
    op.execute("DROP FUNCTION IF EXISTS fn_cascade_comments_step()")

    op.execute("DROP TRIGGER IF EXISTS trg_cascade_justifications_step ON action_plan_steps")
    op.execute("DROP FUNCTION IF EXISTS fn_cascade_justifications_step()")

    # 2. Dropar accept_email
    op.drop_column("users", "accept_email")

    # 3. Recriar step_id (nullable)
    op.add_column(
        "justifications",
        sa.Column("step_id", postgresql.UUID(as_uuid=True), nullable=True),
    )
    op.add_column(
        "comments",
        sa.Column("step_id", postgresql.UUID(as_uuid=True), nullable=True),
    )

    # 4. Migrar de volta (perde registros com parent_type='kr')
    op.execute(
        "UPDATE justifications SET step_id = parent_id WHERE parent_type = 'step'"
    )
    op.execute(
        "DELETE FROM justifications WHERE parent_type = 'kr'"
    )
    op.execute(
        "UPDATE comments SET step_id = parent_id WHERE parent_type = 'step'"
    )
    op.execute(
        "DELETE FROM comments WHERE parent_type = 'kr'"
    )

    # 5. Dropar índices
    op.drop_index("ix_comments_parent", "comments")
    op.drop_index("ix_justifications_parent", "justifications")

    # 6. Dropar parent_type e parent_id
    op.drop_column("comments", "parent_id")
    op.drop_column("comments", "parent_type")
    op.drop_column("justifications", "parent_id")
    op.drop_column("justifications", "parent_type")

    # 7. Recriar FKs (assumindo que não há órfãos)
    op.create_foreign_key(
        "delay_justifications_step_id_fkey",
        "justifications", "action_plan_steps",
        ["step_id"], ["id"],
        ondelete="CASCADE",
    )
    op.create_foreign_key(
        "step_comments_step_id_fkey",
        "comments", "action_plan_steps",
        ["step_id"], ["id"],
        ondelete="CASCADE",
    )

    # 8. Renomear tabelas de volta
    op.rename_table("comments", "step_comments")
    op.rename_table("justifications", "delay_justifications")

    # 9. Dropar enums
    op.execute("DROP TYPE IF EXISTS comment_parent_type")
    op.execute("DROP TYPE IF EXISTS justification_parent_type")