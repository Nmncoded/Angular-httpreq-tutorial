import { Component, Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, throwError, tap } from 'rxjs';

import { Place } from './place.model';
import { ErrorService } from '../shared/error.service';

@Injectable({
  providedIn: 'root',
})
export class PlacesService {
  private errorService = inject(ErrorService);
  private userPlaces = signal<Place[]>([]);
  private httpClient = inject(HttpClient);
  loadedUserPlaces = this.userPlaces.asReadonly();

  loadAvailablePlaces() {
    return this.fetchPlaces('http://localhost:3000/places', 'Failed to fetch available places');
  }

  loadUserPlaces() {
    return this.fetchPlaces('http://localhost:3000/user-places', 'Failed to fetch user places').pipe(tap({
      next: (places) => this.userPlaces.set(places),
    }));
  }

  addPlaceToUserPlaces(place: Place) {
    const prevPlaces = this.userPlaces();
    if(prevPlaces.some((p) => p.id === place.id)) {
      this.errorService.showError('Place already added');
      return throwError(() => new Error('Place already added'));
    }
    this.userPlaces.update((userPlaces) => [...userPlaces, place]);
    return this.httpClient.put<{ userPlaces: Place[] }>('http://localhost:3000/user-places', { placeId: place.id })
    .pipe(map((data) => data.userPlaces), catchError((error) => {
      this.userPlaces.set(prevPlaces);
      this.errorService.showError(error.error.message);
      return throwError(() => new Error(error.error.message))
    }))
    
  }

  removeUserPlace(place: Place) {
    const prevPlaces = this.userPlaces();
    this.userPlaces.set(prevPlaces.filter((p) => p.id !== place.id));
    return this.httpClient.delete<{ userPlaces: Place[] }>(`http://localhost:3000/user-places/${place.id}`)
    .pipe(map((data) => data.userPlaces), catchError((error) => {
      this.userPlaces.set(prevPlaces);
      this.errorService.showError(error.error.message);
      return throwError(() => new Error(error.error.message))
    }))
  }

  private fetchPlaces(url: string,errorMessage: string){
    return this.httpClient.get<{ places: Place[] }>(url)
      .pipe(map((data) => data.places), catchError((error) => throwError(() => new Error(errorMessage))))
      
  }
}
