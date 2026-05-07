import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * TopbarComponent
 *
 * Displays the page title and a user avatar placeholder.
 *
 * Simplified: The user info is hardcoded. A full implementation would
 * inject an AuthService to get the current user's name and avatar,
 * and include a dropdown menu for profile/logout actions.
 */
@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './topbar.component.html',
  styleUrl: './topbar.component.scss'
})
export class TopbarComponent {}
