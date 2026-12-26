import 'reflect-metadata';
import { Module } from '@nestjs/common';
import { APP_GUARD, NestFactory } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import cookieParser from 'cookie-parser';
import { AuthController } from './auth';

@Module({
  imports: [ThrottlerModule.forRoot([{ ttl: 60000, limit: 60 }])],
  controllers: [AuthController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
class AppModule {}

async function main() {
  const app = await NestFactory.create(AppModule);
  app.getHttpAdapter().getInstance().set('trust proxy', 'loopback');
  const origin = process.env.WEB_ORIGIN ?? 'http://localhost:3000';
  app.use(cookieParser());
  app.use((req: any, res: any, next: any) => {
    // CSRF: cizí web nesmí posílat změny
    if (req.method !== 'GET' && req.headers.origin && req.headers.origin !== origin) return res.status(403).end();
    next();
  });
  app.enableCors({ origin, credentials: true });
  await app.listen(process.env.PORT ?? 4000);
}
main();
