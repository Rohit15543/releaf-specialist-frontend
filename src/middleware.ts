import { NextResponse } from 'next/server';
import { parse } from 'cookie';
import { match } from 'path-to-regexp';
import { environment } from './config';

const apiURL = environment.apiURL;

async function getRoleData() {
  try {
    const response = await fetch(`${apiURL}misc/roles`);

    if (!response.ok) {
      console.log(`${apiURL}misc/roles`)
      console.error("Roles API failed:", response.status);
      return [];
    }

    const contentType = response.headers.get("content-type");
    if (!contentType?.includes("application/json")) {
      console.error("Roles API did not return JSON");
      return [];
    }

    const roleData = await response.json();
    return roleData?.data || [];
  } catch (error) {
    console.error("Error fetching role data:", error);
    return [];
  }
}

async function getStaffPermissions() {
  try {
    const response = await fetch(`${apiURL}staff/get-permissions`);

    if (!response.ok) {
      console.log(`${apiURL}misc/roles`)
      console.error("Permissions API failed:", response.status);
      return [];
    }

    const contentType = response.headers.get("content-type");
    if (!contentType?.includes("application/json")) {
      console.error("Permissions API did not return JSON");
      return [];
    }

    const permissionData = await response.json();
    return permissionData?.data || [];
  } catch (error) {
    console.error("Error fetching permission data:", error);
    return [];
  }
}

export default async function middleware(req: any) {
  const cookies = parse(req.headers.get('cookie') || '');
  const token = cookies.token;
  const role_id: any = cookies.role_id;
  const formCompleted = cookies.appointment;
  const { pathname, search } = req.nextUrl;

  const loginPath = '/login';

  const roles = await getRoleData();
  const permissions = await getStaffPermissions();
  const permission = Array.isArray(permissions) ? permissions[0] : permissions;

  // Define role IDs
  const ROLES = {
    ADMIN: roles?.find((r: any) => r.role === 'admin')?._id,
    USER: roles?.find((r: any) => r.role === 'user')?._id,
    STAFF: roles?.find((r: any) => r.role === 'staff')?._id,
    DOCTOR: roles?.find((r: any) => r.role === 'doctor')?._id,
  };

  // Role-specific protected routes
  const roleProtectedRoutes = {
    [ROLES.USER]: [
      '/refer-earn', '/profile', '/my-appointments/:id', '/my-appointments',
      '/upload-document/:id', '/user/change-date-time/:id', '/thanku'
    ],
    [ROLES.DOCTOR]: [
      '/availability', '/myappointments', '/my-profile', '/doctor/appointment',
      '/doctor/appointment:id'
    ]
  };

  // Admin/staff general protected routes
  const allProtectedRoutes = [
    '/appointments', '/staff', '/edit-staff/:id', '/edit-doctor/:id', '/edit-patient/:id',
    '/states', '/coupon', '/create-doctor', '/create-patient', '/create-staff',
    '/doctor-view', '/patient-view/:id', '/doctors', '/patients', '/tasks',
    '/appointments/:id', '/reschedule/:id', '/change-date-time/:id', '/leads'
  ];

  // Combine all protected routes
  const protectedRoutes = [
    ...Object.values(roleProtectedRoutes).flat(),
    ...allProtectedRoutes
  ];

  // ---------------------------
  // BLOCK ACCESS IF NO LOGIN
  // ---------------------------
  const isProtectedRoute = protectedRoutes.some(route =>
    match(route, { decode: decodeURIComponent })(pathname)
  );

  if (isProtectedRoute && !token) {
    const loginUrl = new URL(loginPath, req.url);
    loginUrl.searchParams.set('callbackUrl', pathname + search);
    return NextResponse.redirect(loginUrl);
  }

  // ---------------------------
  // User role protected routes
  // ---------------------------
  const isRoleProtected = Object.values(roleProtectedRoutes).flat()
    .some(route => match(route, { decode: decodeURIComponent })(pathname));

  if (token && isRoleProtected) {
    const allowedRoutes = roleProtectedRoutes[role_id] || [];
    const isAllowed = allowedRoutes.some(routePattern =>
      match(routePattern, { decode: decodeURIComponent })(pathname)
    );

    if (!isAllowed) {
      return NextResponse.redirect(new URL('/', req.url));
    }
  }

  // ---------------------------
  // Admin/Staff permissions
  // ---------------------------
  const isAdminProtected = allProtectedRoutes.some(route =>
    match(route, { decode: decodeURIComponent })(pathname)
  );

  if (token && isAdminProtected) {
    if (role_id === ROLES.ADMIN) {
      // admin allowed everywhere
    } else if (role_id === ROLES.STAFF) {
      const permissionRouteMap: Record<string, (p: any) => boolean> = {
        '/doctors': p => p.doctor?.read,
        '/edit-doctor/:id': p => p.doctor?.update,
        '/create-doctor': p => p.doctor?.create,
        '/staff': () => false,
        '/appointments': p => p.appointment?.view,
        '/appointments/:id': p => p.appointment?.view,
        '/appointment': p => p.appointment?.approve,
        '/patients': p => p.user?.read,
        '/patient-view/:id': p => p.user?.read,
        '/leads': p => p.user?.read,
        '/edit-patient/:id': p => p.user?.update,
        '/create-patient': p => p.user?.create,
        '/tasks': p => p.notes?.read,
        '/change-date-time/:id': p => p.appointment?.reschedule,
      };

      let hasPermission = false;

      for (const routePattern in permissionRouteMap) {
        if (match(routePattern, { decode: decodeURIComponent })(pathname)) {
          hasPermission = permissionRouteMap[routePattern](permission);
          break;
        }
      }

      if (!hasPermission) {
        return NextResponse.redirect(new URL('/', req.url));
      }
    } else {
      return NextResponse.redirect(new URL('/', req.url));
    }
  }

  return NextResponse.next();
}
