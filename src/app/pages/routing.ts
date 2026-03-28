import { Routes } from '@angular/router';
import { PermissionGuard } from '../modules/auth/services/permission.guard';
//import { PermissionGuard } from './permission.guard'; // 🔴 Asegúrate de que la ruta de importación sea correcta

const Routing: Routes = [
  {
    path: 'dashboard',
    loadChildren: () => import('./dashboard/dashboard.module').then((m) => m.DashboardModule),
  },
  {
    path: 'builder',
    loadChildren: () => import('./builder/builder.module').then((m) => m.BuilderModule),
  },
  {
    path: 'crafted/pages/profile',
    loadChildren: () => import('../modules/profile/profile.module').then((m) => m.ProfileModule),
  },
  {
    path: 'crafted/account',
    loadChildren: () => import('../modules/account/account.module').then((m) => m.AccountModule),
  },
  {
    path: 'users',
    canActivate: [PermissionGuard], // 🛡️ PROTEGIDO
    data: { permission: 'view_users' },
    loadChildren: () => import('../modules/user/user.module').then((m) => m.UserModule),
  },
  {
    path: 'categorias',
    canActivate: [PermissionGuard], // 🛡️ PROTEGIDO
    data: { permission: 'view_categories' },
    loadChildren: () => import('../modules/categories/categories.module').then((m) => m.CategoriesModule),
  },
  {
    path: 'cursos',
    canActivate: [PermissionGuard], // 🛡️ PROTEGIDO
    data: { permission: 'view_courses' },
    loadChildren: () =>
      import('../modules/course/course.module').then((m) => m.CourseModule),
  },
  {
    path: 'cupones',
    canActivate: [PermissionGuard], // 🛡️ PROTEGIDO
    data: { permission: 'view_coupons' },
    loadChildren: () =>
      import('../modules/coupon/coupon.module').then((m) => m.CouponModule),
  },
  {
    path: 'descuento',
    canActivate: [PermissionGuard], // 🛡️ PROTEGIDO
    data: { permission: 'view_discounts' },
    loadChildren: () =>
      import('../modules/discount/discount.module').then((m) => m.DiscountModule),
  },
  {
    path: 'about',
    canActivate: [PermissionGuard], // 🛡️ PROTEGIDO
    data: { permission: 'manage_about' },
    loadChildren: () => import('../modules/about/about.module').then(m => m.AboutModule)
  },
  {
    path: 'apps/roles',
    canActivate: [PermissionGuard], // 🛡️ PROTEGIDO
    data: { permission: 'view_role' },
    loadChildren: () => import('./role/role.module').then((m) => m.RoleModule),
  },
  {
    path: 'apps/permissions',
    canActivate: [PermissionGuard], // 🛡️ PROTEGIDO
    data: { permission: 'view_role' }, // Usamos view_role o el que definas para permisos
    loadChildren: () => import('./permission/permission.module').then((m) => m.PermissionModule),
  },
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: 'error/404',
  },
];

export { Routing };