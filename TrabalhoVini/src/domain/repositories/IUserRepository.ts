export interface IUserRepository {
  findByEmail(email: string): Promise<any>;
  create(data: any): Promise<any>;
}