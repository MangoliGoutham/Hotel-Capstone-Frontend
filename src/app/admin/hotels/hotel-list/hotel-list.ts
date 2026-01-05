import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AdminService } from '../../services/admin.service';
import { Hotel } from '../../../shared/models/hotel.models';

@Component({
  selector: 'app-hotel-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './hotel-list.html',
  styleUrl: './hotel-list.css'
})
export class HotelListComponent implements OnInit {
  hotels: Hotel[] = [];
  isLoading = true;

  constructor(private adminService: AdminService) { }

  ngOnInit() {
    this.loadHotels();
  }

  loadHotels() {
    this.isLoading = true;
    this.adminService.getHotels().subscribe({
      next: (data) => {
        this.hotels = data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading hotels', error);
        this.isLoading = false;
      }
    });
  }

  deleteHotel(id: number) {
    if (confirm('Are you sure you want to delete this hotel?')) {
      this.adminService.deleteHotel(id).subscribe({
        next: () => {
          this.hotels = this.hotels.filter(h => h.id !== id);
        },
        error: (error) => console.error('Error deleting hotel', error)
      });
    }
  }
}
