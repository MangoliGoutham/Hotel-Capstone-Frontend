import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AdminService } from '../../services/admin.service';
import { Room } from '../../../shared/models/room.models';

@Component({
  selector: 'app-room-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './room-list.html',
  styleUrl: './room-list.css'
})
export class RoomListComponent implements OnInit {
  rooms: Room[] = [];
  isLoading = true;

  constructor(private adminService: AdminService) { }

  ngOnInit() {
    this.loadRooms();
  }

  loadRooms() {
    this.isLoading = true;
    this.adminService.getRooms().subscribe({
      next: (data) => {
        this.rooms = data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading rooms', error);
        this.isLoading = false;
      }
    });
  }

  deleteRoom(id: number) {
    if (confirm('Are you sure you want to delete this room?')) {
      this.adminService.deleteRoom(id).subscribe({
        next: () => {
          this.rooms = this.rooms.filter(r => r.id !== id);
        },
        error: (error) => console.error('Error deleting room', error)
      });
    }
  }
}
