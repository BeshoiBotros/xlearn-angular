import { Department, Semester } from "./academic";
import { AuthUser } from "./users";

export type ContentType = 'vid_url' | 'video' | 'pdf' | 'ppt';

export interface BaseContent {
    id: string;
    slug: string;
    ar_title?: string;
    en_title?: string;
    name?: string; // API sometimes returns name instead of title for partials
    order: number;
    thumbnail: string | null;
    type: ContentType | string;
    can_download?: boolean;
    url?: string;
}

export interface CourseModule {
    id: string;
    title: string;
    slug: string;
    order: number;
    description: string;
    contents?: BaseContent[];
}

export interface Course {
    id: string;
    ar_name: string;
    en_name: string;
    slug: string;
    course_code: string;
    image: string | null;
    price: string | number;
    instructor_name: string;
    semester_name?: string;
    created_at: string;
    created_by_name?: string;
    instructor?: AuthUser; // Populated in detail view
    semester?: Semester; // Populated in detail view
    department?: Department; // Populated in detail view
    modules?: CourseModule[]; // Populated in detail view
    status: 'Draft' | 'Published' | 'Archived';
    is_active: boolean;
}
