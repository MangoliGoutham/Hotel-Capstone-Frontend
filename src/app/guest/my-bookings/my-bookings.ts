import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { GuestService } from '../services/guest.service';
import { Reservation } from '../../shared/models/reservation.models';
import { BillService, Bill } from '../services/bill.service';
import { PaymentComponent } from '../payment/payment';
import { NotificationService } from '../../shared/services/notification.service';

@Component({
    selector: 'app-my-bookings',
    standalone: true,
    imports: [CommonModule, RouterModule, PaymentComponent],
    templateUrl: './my-bookings.html',
    styleUrl: './my-bookings.css'
})
export class MyBookingsComponent implements OnInit {
    reservations: Reservation[] = [];
    bills: { [reservationId: number]: Bill } = {};
    isLoading = true;
    isCancelling: number | null = null;

    // Payment Modal State
    showPaymentModal = false;
    selectedBill: Bill | null = null;

    billErrorMessages: { [reservationId: number]: string } = {};
    billErrors: { [reservationId: number]: boolean } = {};

    constructor(
        private guestService: GuestService,
        private billService: BillService,
        private notificationService: NotificationService
    ) { }

    ngOnInit() {
        this.loadReservations();
    }

    loadReservations() {
        this.isLoading = true;
        // guestService method is getMyBookings based on previous content
        this.guestService.getMyBookings().subscribe({
            next: (data) => {
                this.reservations = data;
                this.isLoading = false;
                this.loadBills();
            },
            error: (err) => {
                console.error(err);
                this.isLoading = false;
            }
        });
    }

    loadBills() {
        // Fetch bills for any checked-out reservations
        this.reservations.forEach(res => {
            if (res.status === 'Checked-out' || res.status === 'CheckedOut') {
                this.billService.getBillByReservation(res.id).subscribe({
                    next: (bill) => {
                        this.bills[res.id] = bill;
                        this.billErrors[res.id] = false;
                        this.billErrorMessages[res.id] = '';
                    },
                    error: (err) => {
                        console.error('Error fetching bill', err);
                        this.billErrors[res.id] = true;
                        const detail = err.error?.message || err.message || JSON.stringify(err);
                        this.billErrorMessages[res.id] = `Error: ${detail}`;
                    }
                });
            }
        });
    }

    canCancel(res: Reservation): boolean {
        return res.status === 'Pending' || res.status === 'Confirmed';
    }

    cancelReservation(id: number) {
        if (!confirm('Are you sure you want to cancel this reservation?')) return;

        this.isCancelling = id;
        this.guestService.cancelReservation(id).subscribe({
            next: () => {
                this.notificationService.show('Reservation cancelled successfully.', 'success');
                this.isCancelling = null;
                this.loadReservations(); // Refresh list to see Cancelled status
            },
            error: (err) => {
                console.error(err);
                this.isCancelling = null;
                this.notificationService.show('Failed to cancel reservation.', 'error');
            }
        });
    }

    downloadInvoice(res: Reservation) {
        this.notificationService.show(`Downloading invoice for Reservation #${res.reservationNumber}... (Feature mock)`);
    }

    // Payment Logic integrated from previous file
    initiatePayment(bill: Bill) {
        this.selectedBill = bill;
        this.showPaymentModal = true;
    }

    processPayment() {
        if (!this.selectedBill) return;

        this.billService.payBill(this.selectedBill.id).subscribe({
            next: (updatedBill) => {
                this.bills[this.selectedBill!.reservationId] = updatedBill;
                this.showPaymentModal = false;
                this.selectedBill = null;
                this.notificationService.show('Bill paid successfully!', 'success');
                this.loadReservations();
            },
            error: (err) => {
                console.error(err);
                this.notificationService.show('Payment failed. Please try again.', 'error');
                this.showPaymentModal = false;
            }
        });
    }
}
