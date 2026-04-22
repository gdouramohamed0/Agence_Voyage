import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { SignUpDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { v4 as uuidv4 } from 'uuid';
import { ConfigService } from '@nestjs/config';
import { MailService } from '../mail/mail.service';
import { OAuth2Client } from 'google-auth-library';

@Injectable()
export class AuthService {
  private resetTokens = new Map<string, { email: string; expiresAt: Date }>();
  private googleClient: OAuth2Client;

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private mailService: MailService,
  ) {
    this.googleClient = new OAuth2Client(
      this.configService.get<string>('GOOGLE_CLIENT_ID'),
    );
  }

  // REGISTER
  async signup(signupDto: SignUpDto): Promise<any> {
    const { name, email, password } = signupDto;

    const existingUser = await this.usersService.findByEmail(email);
    if (existingUser) {
      throw new ConflictException('Un compte avec cet email existe déjà.');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await this.usersService.create({
      name,
      email,
      password: hashedPassword,
      provider: 'local',
    });

    return { message: 'Compte créé avec succès', user };
  }

  // LOGIN
async login(loginDto: LoginDto) {
  const { email, password } = loginDto;

  const user = await this.usersService.findByEmail(email);
  if (!user) throw new UnauthorizedException('Email ou mot de passe incorrect.');

  // Bloquer la connexion classique pour les comptes Google
  if (user.provider === 'google') {
    throw new UnauthorizedException('Ce compte utilise la connexion Google.');
  }

  // Vérification que le mot de passe existe bien (ne sera jamais null ici grâce au check provider)
  if (!user.password) {
    throw new UnauthorizedException('Email ou mot de passe incorrect.');
  }

  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) throw new UnauthorizedException('Email ou mot de passe incorrect.');

  const token = this.jwtService.sign({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  return {
    access_token: token,
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
  };
}

  // GOOGLE LOGIN
  async googleLogin(token: string) {
    const ticket = await this.googleClient.verifyIdToken({
      idToken: token,
      audience: this.configService.get<string>('GOOGLE_CLIENT_ID'),
    });

    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
      throw new UnauthorizedException('Token Google invalide.');
    }

    let user = await this.usersService.findByEmail(payload.email);

    if (!user) {
      // Créer le compte automatiquement avec provider = google
      user = await this.usersService.create({
        name: payload.name ?? payload.email,
        email: payload.email,
        password: null as any,
        provider: 'google',
        role: 'user',
      });
    }

    const jwt = this.jwtService.sign({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      access_token: jwt,
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    };
  }

  // FORGOT PASSWORD
  async forgotPassword(email: string): Promise<void> {
    const user = await this.usersService.findByEmail(email);
    if (!user) return; // Sécurité : ne pas révéler si l'email existe

    if (user.provider === 'google') return; // Pas de reset pour comptes Google

    const token = uuidv4();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
    this.resetTokens.set(token, { email, expiresAt });

    const frontendUrl = this.configService.get<string>('FRONTEND_URL');
    const resetUrl = `${frontendUrl}/reset-password?token=${token}`;

    await this.mailService.sendPasswordReset(email, resetUrl);
  }

  // RESET PASSWORD
  async resetPassword(token: string, newPassword: string): Promise<void> {
    const entry = this.resetTokens.get(token);

    if (!entry) throw new NotFoundException('Lien invalide ou expiré.');
    if (new Date() > entry.expiresAt) {
      this.resetTokens.delete(token);
      throw new NotFoundException('Lien expiré. Veuillez refaire une demande.');
    }

    const user = await this.usersService.findByEmail(entry.email);
    if (!user) throw new NotFoundException('Utilisateur introuvable.');

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.usersService.updatePassword(user.id, hashedPassword);
    this.resetTokens.delete(token);
  }

  // CREATE ADMIN
  async createAdmin() {
    const adminEmail = this.configService.get<string>('ADMIN_EMAIL');
    const adminPassword = this.configService.get<string>('ADMIN_PASSWORD');

    if (!adminEmail || !adminPassword) {
      throw new Error('ADMIN_EMAIL et ADMIN_PASSWORD doivent être définis dans .env');
    }

    const existing = await this.usersService.findByEmail(adminEmail);
    if (existing) {
      throw new ConflictException('Un admin avec cet email existe déjà.');
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    return this.usersService.create({
      name: 'Admin',
      email: adminEmail,
      password: hashedPassword,
      provider: 'local',
      role: 'admin',
    });
  }
}