import { Injectable } from '@angular/core';
import { BehaviorSubject, forkJoin, Observable } from 'rxjs';
import { Person } from '../models/person.model';
import { GeocodingService } from './geocoding.service';

@Injectable({
  providedIn: 'root'
})
export class FamilyService {
  private personsSubject = new BehaviorSubject<Person[]>([]);
  public persons$ = this.personsSubject.asObservable();

  constructor(private geocodingService: GeocodingService) {}

  loadPersonsFromJson(jsonData: Person[]): void {
    // Geocodierung für alle Adressen
    const geocodeRequests = jsonData.map(person => 
      this.geocodingService.geocodeAddress(person.address)
    );

    forkJoin(geocodeRequests).subscribe(coordinates => {
      const personsWithCoords = jsonData.map((person, index) => ({
        ...person,
        coordinates: coordinates[index]
      }));
      this.personsSubject.next(personsWithCoords);
    });
  }

  getPersonById(id: number): Person | undefined {
    return this.personsSubject.value.find(person => person.id === id);
  }

  getPersonsWithCoordinates(): Person[] {
    return this.personsSubject.value.filter(person => person.coordinates);
  }
}