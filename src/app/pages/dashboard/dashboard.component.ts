import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DashboardService } from 'src/app/modules/dashboard/service/dashboard.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {

  public total_users: number = 0;
  public total_categories: number = 0;
  public total_courses: number = 0;
  public total_sales: number = 0;
  public recent_users: any[] = [];

  constructor(
    private dashboardService: DashboardService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.getDashboardData();
  }

  getDashboardData() {
    this.dashboardService.getConfigDashboard().subscribe({
      next: (resp: any) => {
        this.total_users = resp.total_users;
        this.total_categories = resp.total_categories;
        this.total_courses = resp.total_courses;
        this.total_sales = resp.total_sales;
        this.recent_users = resp.recent_users.data;
        
        this.cdr.detectChanges();
      },
      error: (err) => console.error("Error al obtener datos:", err)
    });
  }
}