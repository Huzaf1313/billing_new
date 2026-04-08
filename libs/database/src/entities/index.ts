import { CustomerEntity } from './customer.entity';
import { ProductEntity } from './product.entity';
import { UserEntity } from './user.entity';

export const entities = [UserEntity,CustomerEntity,ProductEntity];

export * from './user.entity';
export * from './customer.entity';
export *from './product.entity';

