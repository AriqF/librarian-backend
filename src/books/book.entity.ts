import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

/** A catalog title with a physical copy count. Soft-deleted (deletedAt) to keep history. */
@Entity('books')
export class Book {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 500 })
  title!: string;

  @Column({ type: 'varchar', length: 255 })
  author!: string;

  @Index('uq_books_isbn', { unique: true, where: '"isbn" IS NOT NULL' })
  @Column({ type: 'varchar', length: 20, nullable: true })
  isbn!: string | null;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ name: 'cover_url', type: 'varchar', length: 1000, nullable: true })
  coverUrl!: string | null;

  @Column({ name: 'total_copies', type: 'int', default: 0 })
  totalCopies!: number;

  @Column({ name: 'available_copies', type: 'int', default: 0 })
  availableCopies!: number;

  @Column({ name: 'max_loan_days', type: 'int' })
  maxLoanDays!: number;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt!: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
