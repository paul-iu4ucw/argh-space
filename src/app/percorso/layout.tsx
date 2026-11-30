import { requireCourse } from "@/lib/course-access";

export default async function CourseLayout({ children }: { children: React.ReactNode }) {
  await requireCourse();
  return children;
}
