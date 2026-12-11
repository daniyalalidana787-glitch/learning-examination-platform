export type Profile = {
  id: string;
  full_name: string;
  email: string;
  role: "admin" | "student";
  avatar_url?: string | null;
};

export type Course = {
  id: string;
  title: string;
  description: string;
  category: string;
  level: string;
  thumbnail_url?: string | null;
  published: boolean;
  created_at?: string;
};

export type Enrollment = {
  id: string;
  course_id: string;
  student_id: string;
  status: "pending" | "approved" | "rejected";
  courses?: Course;
};
