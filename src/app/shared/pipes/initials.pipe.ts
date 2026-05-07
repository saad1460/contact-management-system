import { Pipe, PipeTransform } from '@angular/core';

/**
 * InitialsPipe extracts initials from a first and last name.
 * Used in the avatar component when no profile image is available.
 *
 * Example: "John Doe" → "JD"
 */
@Pipe({
  name: 'initials',
  standalone: true
})
export class InitialsPipe implements PipeTransform {
  transform(firstName: string, lastName: string): string {
    const first = firstName?.trim().charAt(0).toUpperCase() ?? '';
    const last = lastName?.trim().charAt(0).toUpperCase() ?? '';
    return `${first}${last}`;
  }
}
