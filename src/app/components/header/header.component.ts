import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DrawerModule } from 'primeng/drawer';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, DrawerModule],
  templateUrl: './header.component.html'
})
export class HeaderComponent {
  mobileMenuOpen = signal(false);

  scrollTo(id: string, event?: Event): void {
    event?.preventDefault();
    this.mobileMenuOpen.set(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }
}
