import {
  Component,
  OnInit,
  AfterViewInit,
  ViewChild,
  ElementRef,
  Output,
  EventEmitter,
} from '@angular/core';
import { Person } from '../../models/person.model';
import { FamilyService } from '../../services/family.service';
import * as L from 'leaflet';

@Component({
  selector: 'app-map',
  template: `
    <div class="mapWrapper" style="width: 100%;">
      <div id="mapContainer" #mapContainer style="height: 600px;"></div>
    </div>
  `,
})
export class MapComponent implements OnInit, AfterViewInit {
  @ViewChild('mapContainer', { static: true }) mapContainer!: ElementRef<HTMLDivElement>;
  @Output() personClicked = new EventEmitter<Person>();

  private map!: L.Map;
  private markers: L.Marker[] = [];

  constructor(private familyService: FamilyService) {}

  ngOnInit() {
    this.familyService.persons$.subscribe((persons) => {
      if (this.map) {
        this.updateMarkers(persons);
      }
    });
  }

  ngAfterViewInit() {
    this.initMap();
  }

  private initMap() {
    // Karte auf Deutschland zentrieren
    const component = this.mapContainer.nativeElement;
    this.map = new L.Map(this.mapContainer.nativeElement, {
      layers: [
        new L.TileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap contributors',
        } as L.TileLayerOptions),
      ],
      //center on Niederdorla, geographical center of Germany
      center: new L.LatLng(51.1666, 10.45),
      zoom: 6,
    });

    // Custom Icon für Familienangehörige
    const familyIcon = L.divIcon({
      className: 'custom-marker',
      html: `<div style="
        background-color: #007bff;
        border: 2px solid white;
        border-radius: 50%;
        width: 20px;
        height: 20px;
        box-shadow: 0 2px 5px rgba(0,0,0,0.3);
      "></div>`,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });

    // Initial markers laden
    const personsWithCoords = this.familyService.getPersonsWithCoordinates();
    this.updateMarkers(personsWithCoords);
  }

  private updateMarkers(persons: Person[]) {
    // Alte Marker entfernen
    this.markers.forEach((marker) => this.map.removeLayer(marker));
    this.markers = [];

    // Neue Marker hinzufügen
    const personsWithCoords = persons.filter((person) => person.coordinates);

    personsWithCoords.forEach((person) => {
      if (person.coordinates) {
        const marker = L.marker([person.coordinates.lat, person.coordinates.lng])
          .addTo(this.map)
          .bindTooltip(person.name, {
            permanent: false,
            direction: 'top',
            offset: [0, -10],
          });

        marker.on('click', () => {
          this.personClicked.emit(person);
        });

        this.markers.push(marker);
      }
    });

    // Karte auf alle Marker ausrichten, falls welche vorhanden sind
    if (this.markers.length > 0) {
      const group = new L.FeatureGroup(this.markers);
      this.map.fitBounds(group.getBounds().pad(0.1));
    }
  }
}
