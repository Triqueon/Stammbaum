import { Component, OnInit } from '@angular/core';
import { Person } from './models/person.model';
import { FamilyService } from './services/family.service';
import { CommonModule } from '@angular/common';
import { PersonOverlayComponent } from './components/person-overlay/person-overlay.component';
import { MapComponent } from './components/map/map.component';
import { provideHttpClient } from '@angular/common/http';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
  imports: [CommonModule, PersonOverlayComponent, MapComponent],
})
export class AppComponent implements OnInit {
  selectedPerson: Person | null = null;
  loadedPersonsCount = 0;

  constructor(private familyService: FamilyService) {}

  ngOnInit() {
    this.familyService.persons$.subscribe((persons) => {
      this.loadedPersonsCount = persons.length;
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const jsonData = JSON.parse(e.target?.result as string);
          this.familyService.loadPersonsFromJson(jsonData);
        } catch (error) {
          alert('Fehler beim Laden der JSON-Datei: ' + error);
        }
      };
      reader.readAsText(file);
    }
  }

  onPersonClicked(person: Person) {
    this.selectedPerson = person;
  }

  onPersonSelected(personId: number) {
    const person = this.familyService.getPersonById(personId);
    if (person) {
      this.selectedPerson = person;
    }
  }

  closeOverlay() {
    this.selectedPerson = null;
  }
}
