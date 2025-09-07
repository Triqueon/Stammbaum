import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { Person } from '../../models/person.model';
import { FamilyService } from '../../services/family.service';

@Component({
  selector: 'app-person-overlay',
  templateUrl: './person-overlay.component.html',
  styleUrl: './person-overlay.component.scss',
})
export class PersonOverlayComponent implements OnInit {
  @Input() person: Person | null = null;
  @Output() closeOverlay = new EventEmitter<void>();
  @Output() personSelected = new EventEmitter<number>();

  parents: Person[] = [];
  children: Person[] = [];
  currentPartner: Person | null = null;
  pastPartners: Person[] = [];

  constructor(private familyService: FamilyService) {}

  ngOnInit() {
    this.loadRelatedPersons();
  }

  ngOnChanges() {
    this.loadRelatedPersons();
  }

  private loadRelatedPersons() {
    if (!this.person) return;

    this.parents = this.person.parents
      .map((id) => this.familyService.getPersonById(id))
      .filter((person) => person) as Person[];

    this.children = this.person.children
      .map((id) => this.familyService.getPersonById(id))
      .filter((person) => person) as Person[];

    this.currentPartner = this.person.current_partner
      ? this.familyService.getPersonById(this.person.current_partner) || null
      : null;

    this.pastPartners = this.person.past_partners
      .map((id) => this.familyService.getPersonById(id))
      .filter((person) => person) as Person[];
  }

  close() {
    this.closeOverlay.emit();
  }

  selectPerson(personId: number) {
    this.personSelected.emit(personId);
  }
}
