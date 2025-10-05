import { Component, DestroyRef, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { Place } from '../place.model';
import { PlacesComponent } from '../places.component';
import { PlacesContainerComponent } from '../places-container/places-container.component';
import { catchError, map, throwError } from 'rxjs';
import { PlacesService } from '../places.service';

@Component({
  selector: 'app-available-places',
  standalone: true,
  templateUrl: './available-places.component.html',
  styleUrl: './available-places.component.css',
  imports: [PlacesComponent, PlacesContainerComponent],
})
export class AvailablePlacesComponent {
  isFetching = signal(false);
  error = signal<string | undefined>(undefined);
  places = signal<Place[] | undefined>(undefined);
  private placesService = inject(PlacesService);
  private destroyRef = inject(DestroyRef);

  ngOnInit() {
    this.isFetching.set(true);
    const subscription = this.placesService.loadAvailablePlaces().subscribe({
        next: (places) => {
          console.log(places);
          this.places.set(places);

        },
        error: (error:Error) => {
          console.error(error);
          this.error.set(error?.message);
        },
        complete: () => {
          this.isFetching.set(false);
          this.error.set(undefined);
          console.log('Request completed');
        }
      });

      this.destroyRef.onDestroy(() => {
        console.log('Destroyed');
        subscription.unsubscribe();
      });
  }

  onSelectPlace(selectedPlace: Place) {
    console.log(selectedPlace);
    const subscription = this.placesService.addPlaceToUserPlaces(selectedPlace).subscribe({
        next: (userPlaces) => {
          console.log(userPlaces);
          // this.places.set(userPlaces);
        },
        error: (error:Error) => {
          console.error(error);
          this.error.set(error?.message);
        },
        complete: () => {
          console.log('Request completed');
          this.error.set(undefined);

        }
      });

    this.destroyRef.onDestroy(() => {
      console.log('Destroyed');
      subscription.unsubscribe();
    });
  }
}
