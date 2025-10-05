import { bootstrapApplication } from '@angular/platform-browser';
import {  HTTP_INTERCEPTORS, HttpHandlerFn, HttpRequest, provideHttpClient, withInterceptors, withInterceptorsFromDi } from '@angular/common/http';

import { AppComponent } from './app/app.component';
import { LoggingInterceptor } from './app/shared/logging.interceptor';


bootstrapApplication(AppComponent,{
  providers: [
    provideHttpClient(
      withInterceptorsFromDi()
    ),
    { provide: HTTP_INTERCEPTORS, useClass: LoggingInterceptor, multi: true }
  ]
}).catch((err) => console.error(err));
