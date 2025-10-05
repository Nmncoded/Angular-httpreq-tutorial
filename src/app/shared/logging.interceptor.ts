import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
 
@Injectable()
export class LoggingInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<unknown>, handler: HttpHandler): Observable<HttpEvent<any>> {
    console.log('Request : ' + req);
    return handler.handle(req).pipe(tap({
      next: event => {
        console.log('Response: ' + event);
      },
      error: error => {
        console.log('Error: ' + error);
      },
      complete: () => {
        console.log('Request completed');
      },
      finalize: () => {
        console.log('Request finalized');
      }
    }))
  }
}