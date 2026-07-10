export interface QuestionOption {
    id: string;
    option: string;
    is_correct: boolean;
}

export type QuestionLevel = 'easy' | 'medium' | 'simi-hard' | 'hard';
export type QuestionType = 'tf' | 'mcq';

export interface QuestionBankQuestion {
    id: string;
    question_type: QuestionType;
    question: string;
    level: QuestionLevel;
    options: QuestionOption[];
}

export interface QuestionBank {
    id: string;
    ar_name: string;
    en_name: string;
    course_name?: string;
    instructor_name?: string;
    slug: string;
    created_at: string;
    updated_at: string;
    questions?: QuestionBankQuestion[]; // Available in detail view
}

export interface QuizQuestionMark {
    id: string;
    mark: string | number;
    question: QuestionBankQuestion;
    quiz?: string;
}

export interface Quiz {
    id: string;
    slug: string;
    ar_name: string;
    en_name: string;
    ar_description?: string;
    en_description?: string;
    start_date: string;
    end_date: string;
    duration_per_minutes: number;
    course_name?: string;
    created_at: string;
    updated_at: string;
    quiz_question_marks?: QuizQuestionMark[]; // Available in detail view
}

export interface AssignmentQuestionMark {
    id: string;
    mark: string | number;
    question: QuestionBankQuestion;
    assignment?: string;
}

export interface Assignment {
    id: string;
    start_date: string;
    end_date: string;
    description?: string;
    mark: number;
    course_name?: string;
    created_at: string;
    updated_at: string;
    assignment_question_marks?: AssignmentQuestionMark[]; // Available in detail view
}

export interface SubmissionItem {
    id: string;
    question: string;
    selected_option: string | null;
    is_correct: boolean;
    quiz?: string;
    assignment?: string;
}

// Grouped by Quiz ID or Assignment ID, then by Student Username
export type GroupedSubmissions = Record<string, Record<string, SubmissionItem[]>>;
