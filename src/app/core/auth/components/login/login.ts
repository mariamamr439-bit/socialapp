import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Auth } from '../../services/auth/auth';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faEye, faEyeSlash, faSpinner } from '@fortawesome/free-solid-svg-icons';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, FaIconComponent],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit, OnDestroy {
  private readonly router = inject(Router);
  private readonly auth = inject(Auth);
  private readonly fb = inject(FormBuilder);

  // UI State
  errorMessage: string = '';
  isLoading: boolean = false;
  showPassword: boolean = false;

  // FontAwesome Icons
  faEye = faEye;
  faEyeSlash = faEyeSlash;
  faSpinner = faSpinner;

  // Subscription
  sub$: Subscription = new Subscription();

  // Form
  loginForm!: FormGroup;

  ngOnInit(): void {
    this.initForm();
  }

  // ✅ Initialize Form
  private initForm(): void {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
    });
  }

  // ✅ Submit Login
  submitLogin(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched(); // يخلي errors تظهر
      return;
    }

    this.errorMessage = '';
    this.isLoading = true;

    this.sub$.unsubscribe();

    this.sub$ = this.auth.sendLoginData(this.loginForm.value).subscribe({
      next: (res: any) => {
        this.isLoading = false;

        if (res.success) {
          localStorage.setItem('token', res.data.token);
          localStorage.setItem('userdata', JSON.stringify(res.data.user));

          this.router.navigate(['/feed']);
        }
      },
      error: (err: any) => {
        this.isLoading = false;
        this.errorMessage = err?.error?.message || 'Something went wrong';
      },
    });
  }

  // ✅ Cleanup (VERY IMPORTANT)
  ngOnDestroy(): void {
    this.sub$.unsubscribe();
  }
}