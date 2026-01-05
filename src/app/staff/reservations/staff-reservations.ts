import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../admin/services/admin.service';
import { Reservation } from '../../shared/models/reservation.models';

@Component({
  selector: 'app-staff-reservations',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './staff-reservations.html',
  styleUrl: './staff-reservations.css'
})
export class StaffReservationsComponent implements OnInit {
  reservations: Reservation[] = [];
  filteredReservations: Reservation[] = [];
  isLoading = true;
  searchTerm = '';

  constructor(private adminService: AdminService) { }

  ngOnInit() {
    this.loadReservations();
  }

  loadReservations() {
    this.isLoading = true;
    this.adminService.getReservations().subscribe({
      next: (data) => {
        this.reservations = data;
        this.filteredReservations = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
      }
    });
  }

  filterReservations() {
    if (!this.searchTerm) {
      this.filteredReservations = this.reservations;
    } else {
      const term = this.searchTerm.toLowerCase();
      this.filteredReservations = this.reservations.filter(r =>
        r.reservationNumber.toLowerCase().includes(term) ||
        (r.hotelName && r.hotelName.toLowerCase().includes(term)) // Check if hotelName exists on DTO
      );
    }
  }

  updateStatus(reservation: Reservation, newStatus: string) {
    if (confirm(`Are you sure you want to change status to ${newStatus}?`)) {
      this.adminService.updateReservationStatus(reservation.id, newStatus).subscribe({
        next: () => {
          reservation.status = newStatus;
          // Optionally reload to get fresh data
        },
        error: (err) => console.error(err)
      });
    }
  }
}
