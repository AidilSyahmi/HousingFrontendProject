import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { map } from 'rxjs/operators';
import { Layout, Project } from './models/project.model';
import { ProjectService } from './services/project.service';

interface LayoutCard extends Layout {
  image: string;
  layoutDescription: string;
}

@Component({
  selector: 'app-root',
  imports: [CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class App {
  private readonly projectService = inject(ProjectService);

  readonly vm$ = this.projectService.project$.pipe(
    map((project) => ({
      project,
      heroImage: project.imageList?.[0] || project.sitePlan || project.logo,
      address: this.buildAddress(project),
      phone: `+${project.countryCode} ${project.phoneNo}`,
      propertyCategory: this.toTitleCase(project.propertyCategory),
      propertyTypes: project.propertyType?.map((type) => this.toTitleCase(type)).join(', '),
      tenure: this.toTitleCase(project.tenure),
      bumiDiscount: this.toTitleCase(project.bumiDiscount),
      layouts: this.buildLayoutCards(project.layouts || [])
    }))
  );

  refresh(): void {
    this.projectService.refreshProject();
  }

  trackByName(
    index: number,
    item: { name?: string; value?: string; url?: string | string[] }
  ): string | number {
    if (item.name) {
      return item.name;
    }

    if (item.value) {
      return item.value;
    }

    if (Array.isArray(item.url)) {
      return item.url[0] || index;
    }

    return item.url || index;
  }

  trackByImage(index: number, image: string): string {
    return image || String(index);
  }

  private buildAddress(project: Project): string {
    return [
      project.address1,
      project.address2,
      project.address3,
      project.city,
      project.state,
      project.postalCode,
      project.country
    ]
      .filter(Boolean)
      .join(', ');
  }

  private buildLayoutCards(layouts: Layout[]): LayoutCard[] {
    return layouts.map((layout) => ({
      ...layout,
      image:
        layout.url?.[0] ||
        layout.layoutData?.floorPlan?.attachments?.[0]?.value ||
        '',
      layoutDescription:
        layout.layoutData?.description?.value?.[0] || 'Layout details available'
    }));
  }

  private toTitleCase(value: string | undefined | null): string {
    if (!value) {
      return '-';
    }

    return value
      .toLowerCase()
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }
}