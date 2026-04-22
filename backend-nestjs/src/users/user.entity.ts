import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('users')
export class User {

  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ default: 'user' })
  role!: string;

  @Column()
  name!: string;

  @Column({ unique: true })
  email!: string;

@Column({ nullable: true, type: 'text' })
password!: string | null;

  @Column({ nullable: true })
  refreshToken?: string;

  // Pour distinguer les comptes Google des comptes classiques
  @Column({ default: 'local' })
  provider!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}