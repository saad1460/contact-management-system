import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';

/**
 * SidebarComponent
 *
 * Fixed left navigation panel. Contains the app logo and nav links.
 *
 * Simplified: Only the Contacts route is active. A full app would have
 * additional sections (Dashboard, Reports, Settings, etc.) each with
 * their own routes and permission guards.
 */
@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {}
