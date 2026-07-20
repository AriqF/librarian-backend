import { MigrationInterface, QueryRunner, Table } from 'typeorm';

/**
 * Creates the core library tables (users, admins, books, rentals) via the TypeORM schema
 * builder — DB-agnostic, no raw SQL. `overdue` is intentionally NOT a stored column; it is
 * derived on read. Books use a soft-delete column (`deleted_at`) + a copy-count CHECK.
 */
export class CreateCoreTables1784600000000 implements MigrationInterface {
  name = 'CreateCoreTables1784600000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'users',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, default: 'gen_random_uuid()' },
          { name: 'email', type: 'varchar', length: '255', isNullable: false },
          { name: 'password_hash', type: 'varchar', length: '255', isNullable: false },
          { name: 'name', type: 'varchar', length: '255', isNullable: false },
          {
            name: 'status',
            type: 'enum',
            enum: ['pending', 'active', 'disabled'],
            enumName: 'users_status_enum',
            default: "'pending'",
            isNullable: false,
          },
          { name: 'email_verified_at', type: 'timestamptz', isNullable: true },
          { name: 'created_at', type: 'timestamptz', default: 'now()', isNullable: false },
          { name: 'updated_at', type: 'timestamptz', default: 'now()', isNullable: false },
        ],
        indices: [{ name: 'uq_users_email', columnNames: ['email'], isUnique: true }],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: 'admins',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, default: 'gen_random_uuid()' },
          { name: 'email', type: 'varchar', length: '255', isNullable: false },
          { name: 'password_hash', type: 'varchar', length: '255', isNullable: false },
          { name: 'name', type: 'varchar', length: '255', isNullable: false },
          {
            name: 'status',
            type: 'enum',
            enum: ['active', 'disabled'],
            enumName: 'admins_status_enum',
            default: "'active'",
            isNullable: false,
          },
          { name: 'created_at', type: 'timestamptz', default: 'now()', isNullable: false },
          { name: 'updated_at', type: 'timestamptz', default: 'now()', isNullable: false },
        ],
        indices: [{ name: 'uq_admins_email', columnNames: ['email'], isUnique: true }],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: 'books',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, default: 'gen_random_uuid()' },
          { name: 'title', type: 'varchar', length: '500', isNullable: false },
          { name: 'author', type: 'varchar', length: '255', isNullable: false },
          { name: 'isbn', type: 'varchar', length: '20', isNullable: true },
          { name: 'description', type: 'text', isNullable: true },
          { name: 'cover_url', type: 'varchar', length: '1000', isNullable: true },
          { name: 'total_copies', type: 'int', default: 0, isNullable: false },
          { name: 'available_copies', type: 'int', default: 0, isNullable: false },
          { name: 'max_loan_days', type: 'int', isNullable: false },
          { name: 'deleted_at', type: 'timestamptz', isNullable: true },
          { name: 'created_at', type: 'timestamptz', default: 'now()', isNullable: false },
          { name: 'updated_at', type: 'timestamptz', default: 'now()', isNullable: false },
        ],
        indices: [
          {
            name: 'uq_books_isbn',
            columnNames: ['isbn'],
            isUnique: true,
            where: '"isbn" IS NOT NULL',
          },
        ],
        checks: [
          {
            name: 'chk_books_copies',
            expression:
              '"available_copies" >= 0 AND "total_copies" >= 0 AND "available_copies" <= "total_copies"',
          },
        ],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: 'rentals',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, default: 'gen_random_uuid()' },
          { name: 'user_id', type: 'uuid', isNullable: false },
          { name: 'book_id', type: 'uuid', isNullable: false },
          { name: 'rented_at', type: 'timestamptz', default: 'now()', isNullable: false },
          { name: 'due_date', type: 'timestamptz', isNullable: false },
          { name: 'returned_at', type: 'timestamptz', isNullable: true },
          {
            name: 'status',
            type: 'enum',
            enum: ['active', 'returned'],
            enumName: 'rentals_status_enum',
            default: "'active'",
            isNullable: false,
          },
          { name: 'created_at', type: 'timestamptz', default: 'now()', isNullable: false },
          { name: 'updated_at', type: 'timestamptz', default: 'now()', isNullable: false },
        ],
        foreignKeys: [
          {
            name: 'fk_rentals_user',
            columnNames: ['user_id'],
            referencedTableName: 'users',
            referencedColumnNames: ['id'],
            onDelete: 'RESTRICT',
          },
          {
            name: 'fk_rentals_book',
            columnNames: ['book_id'],
            referencedTableName: 'books',
            referencedColumnNames: ['id'],
            onDelete: 'RESTRICT',
          },
        ],
        indices: [
          { name: 'idx_rentals_user_status', columnNames: ['user_id', 'status'] },
          { name: 'idx_rentals_book_status', columnNames: ['book_id', 'status'] },
        ],
      }),
      true,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('rentals');
    await queryRunner.dropTable('books');
    await queryRunner.dropTable('admins');
    await queryRunner.dropTable('users');
  }
}
