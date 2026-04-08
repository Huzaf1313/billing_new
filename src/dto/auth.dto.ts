import { ApiProperty } from "@nestjs/swagger";
import { Exclude, Expose } from "class-transformer";
import { IsEmail, IsNotEmpty, IsString, MinLength } from "class-validator";

export class SignupDto {
    @ApiProperty({ example: 'John', description: 'First name of the user' })
    @IsString()
    @IsNotEmpty({ message: 'First name is required' })
    firstName!: string;
    
    @ApiProperty({ example: 'Doe', description: 'Last name of the user' })
    @IsString()
    @IsNotEmpty({ message: 'Last name is required' })
    lastName!: string;

    @ApiProperty({ example: 'john.doe@example.com', description: 'Email address of the user' })
    @IsString()
    @IsNotEmpty({ message: 'Email is required' })
    @IsEmail({}, { message: 'Invalid email format' })
    email!: string;

    @ApiProperty({ example: 'password123', description: 'Password of the user' })
    @IsString()
    @IsNotEmpty({ message: 'Password is required' })
    @MinLength(6, { message: 'Password must be at least 6 characters long' })
    password!: string;
}

@Exclude()
export class SignUpResponseDto {
    @ApiProperty({ example: 1, description: 'Unique identifier of the user' })
    @Expose()
    id!: number;

    @ApiProperty({ example: 'John', description: 'First name of the user' })
    @Expose()
    firstName!: string;

    @ApiProperty({ example: 'Doe', description: 'Last name of the user' })
    @Expose()
    lastName!: string;

    @ApiProperty({ example: 'john.doe@example.com', description: 'Email address of the user' })
    @Expose()
    email!: string;
}
export class SignInDto {
    @ApiProperty({ example: 'john.doe@example.com', description: 'Email address of the user' })
    @IsString()
    @IsNotEmpty({ message: 'Email is required' })
    @IsEmail({}, { message: 'Invalid email format' })
    email!: string;

    @ApiProperty({ example: 'password123', description: 'Password of the user' })
    @IsString()
    @IsNotEmpty({ message: 'Password is required' })
    password!: string;
}


export class SignInResponseDto {
    @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiam9obi5kb2VAZXhhbXBsZS5jb20iLCJpYXQiOjE2ODg4ODQwMDAsImV4cCI6MTY4ODk3MDQwMH0.4aW8s8n7vZl3z5j8m9n0o1q2r3s4t5u6v7w8x9y0z1', description: 'JWT access token' })
    accessToken!: string;
}