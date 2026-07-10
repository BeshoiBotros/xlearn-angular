export type EnrollmentStatus = 'active' | 'completed' | 'dropped';

export interface Enrollment {
    id: string;
    course: string; // Course ID (UUID)
    student: string; // Student ID (Number)
    course_name: string;
    student_name: string;
    price_at_enrollment?: string | number;
    is_paid: boolean;
    enrolled_at: string;
    last_accessed_at?: string | null;
    completed_at?: string | null;
    progress: number;
    status: EnrollmentStatus;
    final_grade?: string | number | null;
}
