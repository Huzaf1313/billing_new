import { Body, Controller, Post } from '@nestjs/common';
import { ApiBadRequestResponse, ApiBody, ApiConflictResponse, ApiOperation, ApiResponse, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { AuthService } from '../services';
import { SignInDto, SignInResponseDto, SignupDto, SignUpResponseDto } from '../dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Post('signup')
    @ApiOperation({ summary: 'User registration' })
    @ApiBody({ type: SignupDto })
    @ApiResponse({
        status: 201,
        description: 'User registered successfully',
        type: SignUpResponseDto,
    })
    @ApiConflictResponse({
        description: 'User already exists',
    })
    @ApiBadRequestResponse({
        description: 'Validation error',
    })
    signup(@Body() body: SignupDto) {
        return this.authService.signUp(body);
    }

    @Post('signin')
    @ApiOperation({ summary: 'User login' })
    @ApiBody({ type: SignInDto })
    @ApiResponse({
        status: 200,
        description: 'Login successful',
        type: SignInResponseDto,
    })
    @ApiUnauthorizedResponse({
        description: 'Invalid credentials',
    })
    @ApiBadRequestResponse({
        description: 'Validation error',
    })
    signIn(@Body() body: SignInDto) {
        return this.authService.singIn(body);
    }
}