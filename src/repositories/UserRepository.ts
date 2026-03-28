import { AppDataSource } from '../config/database';
import { User, UserRole } from '../entities/User';

export const UserRepository = AppDataSource.getRepository(User).extend({
  findByEmail(email: string): Promise<User | null> {
    return this.findOne({ where: { email: email.toLowerCase() } });
  },

  findByEmailWithPassword(email: string): Promise<User | null> {
    return this.createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.email = :email', { email: email.toLowerCase() })
      .getOne();
  },

  findByUsername(username: string): Promise<User | null> {
    return this.findOne({ where: { username: username.toLowerCase() } });
  },

  findAllEmployees(): Promise<User[]> {
    return this.find({ where: { role: UserRole.EMPLOYEE, isActive: true } });
  },

  findByIdActive(id: string): Promise<User | null> {
    return this.findOne({ where: { id, isActive: true } });
  },
});
