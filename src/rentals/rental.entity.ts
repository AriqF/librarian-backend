import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Book } from '../books/book.entity';
import { User } from '../users/user.entity';

export enum RentalStatus {
  Active = 'active',
  Returned = 'returned',
}

/**
 * A borrow record. `overdue` is NOT stored — it is derived on read
 * (status = active AND due_date < now).
 */
@Entity('rentals')
@Index('idx_rentals_user_status', ['userId', 'status'])
@Index('idx_rentals_book_status', ['bookId', 'status'])
export class Rental {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'user_id' })
  user?: User;

  @Column({ name: 'book_id', type: 'uuid' })
  bookId!: string;

  @ManyToOne(() => Book, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'book_id' })
  book?: Book;

  @Column({ name: 'rented_at', type: 'timestamptz' })
  rentedAt!: Date;

  @Column({ name: 'due_date', type: 'timestamptz' })
  dueDate!: Date;

  @Column({ name: 'returned_at', type: 'timestamptz', nullable: true })
  returnedAt!: Date | null;

  @Column({
    type: 'enum',
    enum: RentalStatus,
    enumName: 'rentals_status_enum',
    default: RentalStatus.Active,
  })
  status!: RentalStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
