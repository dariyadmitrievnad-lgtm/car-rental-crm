import { LOCALE_ID, NgModule, provideZonelessChangeDetection } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { registerLocaleData } from '@angular/common';
import localeRu from '@angular/common/locales/ru';
import { App } from './app';
import { AuthModule } from './page/auth/auth.module';
import { SystemModule } from './page/dashboard/system.module';
import { ErrorPage } from './page/error/error';
import { SharedModule } from './shared/shared.module';
import { AppRoutingModule } from './app-routing.module';
import { authInterceptor } from './shared/interceptors/auth.interceptor';

registerLocaleData(localeRu);

@NgModule({
  declarations: [App, ErrorPage],
  imports: [BrowserModule, SharedModule, AuthModule, SystemModule, AppRoutingModule],
  providers: [
    provideZonelessChangeDetection(),
    provideHttpClient(withInterceptors([authInterceptor])),
    { provide: LOCALE_ID, useValue: 'ru' },
  ],
  bootstrap: [App],
})
export class AppModule {}
