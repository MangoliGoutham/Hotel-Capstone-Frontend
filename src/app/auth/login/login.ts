import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterModule],
    templateUrl: './login.html',
    styleUrl: './login.css'
})
export class LoginComponent {
    credentials = { email: '', password: '' };
    isLoading = false;
    errorMessage = '';

    constructor(
        private authService: AuthService,
        private router: Router,
        private route: ActivatedRoute
    ) { }

    onSubmit() {
        if (!this.credentials.email || !this.credentials.password) {
            this.errorMessage = 'Please enter both email and password.';
            return;
        }

        this.isLoading = true;
        this.errorMessage = '';

        this.authService.login(this.credentials).subscribe({
            next: (response) => {
                this.isLoading = false;
                this.redirectUser(response.role);
            },
            error: (err) => {
                this.isLoading = false;
                if (err.status === 0) {
                    this.errorMessage = 'Network error. Please check if the backend is running at https://localhost:7003';
                } else if (err.status === 401) {
                    this.errorMessage = 'Invalid email or password';
                } else if (err.status >= 500) {
                    this.errorMessage = 'Server error. Please try again later.';
                } else {
                    this.errorMessage = 'An error occurred. Please try again.';
                }
                console.error('Login error:', err);
            }
        });
    }

    private redirectUser(role: string) {
        // Check for returnUrl
        const returnUrl = this.route.snapshot.queryParams['returnUrl'];
        if (returnUrl) {
            this.router.navigateByUrl(returnUrl);
            return;
        }

        // Role-based redirection
        switch (role) {
            case 'Admin':
            case 'HotelManager':
                this.router.navigate(['/admin']);
                break;
            case 'Receptionist':
                this.router.navigate(['/staff']);
                break;
            case 'Guest':
                this.router.navigate(['/']);
                break;
            default:
                this.router.navigate(['/']);
                break;
        }
    }
}
