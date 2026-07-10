export interface AuthUser {
    id: number | string;
    username: string;
    full_name: string | null;
    email: string | null;
    phone_number: string | null;
    national_id: string | null;
    address: string | null;
    city: string | null;
    country: string | null;
    zip_code: string | null;
    is_active: boolean;
    date_joined: string;
    
    // Roles returned by serializer
    is_student?: boolean;
    is_doctor?: boolean;
    is_assistant?: boolean;
    is_salesman?: boolean;
    is_sales_admin?: boolean;
    is_organization_admin?: boolean;
}

export interface PaginatedResponse<T> {
    count: number;
    next: string | null;
    previous: string | null;
    results: T[];
}

export type CreateUserForm = Partial<AuthUser> & { password?: string };
