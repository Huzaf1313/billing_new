
import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import { SignInDto, SignupDto } from '../dto';
import { UserRepository } from '@app/database/repositories';

@Injectable()
export class AuthService {
  constructor(private readonly userRepository: UserRepository) {}

  async signUp(input: SignupDto) {
    const existingUser = await this.userRepository.findByEmail(input.email);

    if (existingUser) {
      throw new BadRequestException('User already exists');
    }

    const hashedPassword = await bcrypt.hash(input.password, 10);

    const user = this.userRepository.create({
      ...input,
      password: hashedPassword,
    });

    return await this.userRepository.save(user);
  }

  async singIn(input: SignInDto) {
    const user = await this.userRepository.findByEmail(input.email);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(input.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email },
      'SECRET_KEY',
      { expiresIn: '1d' },
    );
    

    return {
      accessToken: token,
    };
  }
}