export interface Department {
    id: string;
    ar_name: string;
    en_name: string;
    code: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface AcademicGroup {
    id: string;
    ar_name: string;
    en_name: string;
    department: string; // Foreign key is ID
    created_at: string;
    updated_at: string;
}

export interface Semester {
    id: string;
    academic_group: string | null; // Foreign key is ID
    ar_name: string;
    en_name: string;
    start_date: string;
    end_date: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}
