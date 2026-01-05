import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReportService } from '../services/report.service';

@Component({
    selector: 'app-admin-reports',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="container-fluid">
      <h2 class="mb-4">System Reports</h2>

      <div class="row mb-4">
        <div class="col-md-4">
            <div class="card shadow-sm h-100">
                <div class="card-body">
                    <h5 class="card-title">Occupancy Rate</h5>
                    <div class="d-flex align-items-center justify-content-between my-3">
                        <input type="date" class="form-control me-2" [(ngModel)]="occupancyDate" (change)="loadOccupancy()">
                    </div>
                    <div *ngIf="occupancyData" class="text-center py-3">
                         <div class="display-4 text-primary">{{ occupancyData.occupancyRate | percent }}</div>
                         <p class="text-muted">{{ occupancyData.occupiedRooms }} / {{ occupancyData.totalRooms }} Rooms Occupied</p>
                    </div>
                </div>
            </div>
        </div>

        <div class="col-md-8">
             <div class="card shadow-sm h-100">
                <div class="card-body">
                    <h5 class="card-title">Revenue Report</h5>
                    <div class="d-flex gap-2 my-3">
                        <input type="date" class="form-control" [(ngModel)]="startDate">
                        <input type="date" class="form-control" [(ngModel)]="endDate">
                        <button class="btn btn-primary" (click)="loadRevenue()">Generate</button>
                    </div>
                    <div *ngIf="revenueData" class="row text-center mt-4">
                        <div class="col-md-4">
                            <h6>Total Revenue</h6>
                            <h3 class="text-success">{{ revenueData.totalRevenue | currency }}</h3>
                        </div>
                        <div class="col-md-4">
                            <h6>Room Charges</h6>
                            <h4 class="text-muted">{{ revenueData.roomRevenue | currency }}</h4>
                        </div>
                        <div class="col-md-4">
                            <h6>Services/Tax</h6>
                            <h4 class="text-muted">{{ revenueData.otherRevenue | currency }}</h4>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  `
})
export class AdminReportsComponent implements OnInit {
    occupancyDate = new Date().toISOString().split('T')[0];
    startDate = new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0];
    endDate = new Date().toISOString().split('T')[0];

    occupancyData: any;
    revenueData: any;

    constructor(private reportService: ReportService) { }

    ngOnInit() {
        this.loadOccupancy();
        this.loadRevenue();
    }

    loadOccupancy() {
        this.reportService.getOccupancy(this.occupancyDate).subscribe(data => {
            // Data is an array of hotels. Aggregate it.
            const list = data as any[];
            if (list && list.length > 0) {
                const totalRooms = list.reduce((sum, item) => sum + item.totalRooms, 0);
                const occupiedRooms = list.reduce((sum, item) => sum + item.occupiedRooms, 0);
                const occupancyRate = totalRooms > 0 ? occupiedRooms / totalRooms : 0;

                this.occupancyData = {
                    totalRooms,
                    occupiedRooms,
                    occupancyRate,
                    details: list // Keep details if we want to show a table later
                };
            } else {
                this.occupancyData = { totalRooms: 0, occupiedRooms: 0, occupancyRate: 0 };
            }
        });
    }

    loadRevenue() {
        this.reportService.getRevenue(this.startDate, this.endDate).subscribe(data => {
            // Data is an array of hotels. Aggregate it.
            const list = data as any[];
            if (list && list.length > 0) {
                const totalRevenue = list.reduce((sum, item) => sum + item.totalRevenue, 0);
                // Assuming backend DTO doesn't explicitly separate Room vs Other revenue yet (based on ReportService.cs review)
                // ReportService.cs showed it calculating 'totalRevenue' from reservations.
                // We will use totalRevenue. 'roomRevenue' and 'otherRevenue' placehoders can be derived or set to 0.

                this.revenueData = {
                    totalRevenue,
                    roomRevenue: totalRevenue, // Simplification for now
                    otherRevenue: 0,
                    details: list
                };
            } else {
                this.revenueData = { totalRevenue: 0, roomRevenue: 0, otherRevenue: 0 };
            }
        });
    }
}
