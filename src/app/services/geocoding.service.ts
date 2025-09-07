import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class GeocodingService {
  private readonly NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';

  private readonly http = inject(HttpClient);
  constructor() {}

  geocodeAddress(address: string): Observable<{ lat: number; lng: number } | null> {
    if (!address) {
      return of(null);
    }

    const params = {
      q: address,
      format: 'json',
      limit: '1',
    };

    return this.http.get<any[]>(this.NOMINATIM_URL, { params }).pipe(
      map((results) => {
        if (results && results.length > 0) {
          return {
            lat: parseFloat(results[0].lat),
            lng: parseFloat(results[0].lon),
          };
        }
        return null;
      }),
      catchError(() => of(null))
    );
  }
}
