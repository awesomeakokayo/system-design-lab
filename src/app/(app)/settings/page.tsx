import SettingsForm from "@/components/SettingsForm";
import { LESSONS, MODULE_BY_ID } from "@/content";
import { getCurrentUser } from "@/lib/auth";
import { getAiStatus } from "@/lib/ai";
import { isGoogleAuthConfigured } from "@/lib/googleAuth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const aiStatus = await getAiStatus(user.id);
  const startLessonId =
    (typeof user.profile.preferences?.startLessonId === "string" && user.profile.preferences.startLessonId) ||
    (typeof user.profile.onboarding_answers?.startLessonId === "string" && user.profile.onboarding_answers.startLessonId) ||
    "m01-l01";
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <span className="eyebrow">Settings</span>
          <h1>Account, pace, and data.</h1>
          <p className="lead">Set your goal, manage your account, and control your learning record.</p>
        </div>
      </div>
      <SettingsForm
        user={{
          name: user.name,
          email: user.email,
          isGuest: user.isGuest,
          goal: user.profile.goal,
          experience: user.profile.experience_level,
          dailyMinutes: user.profile.daily_minutes,
          startLessonId,
        }}
        aiStatus={{ configured: aiStatus.configured, provider: aiStatus.provider, model: aiStatus.model, dailyLimit: aiStatus.dailyLimit, usedToday: aiStatus.usedToday }}
        lessonOptions={LESSONS.map((lesson) => ({ id: lesson.id, title: lesson.title, week: MODULE_BY_ID[lesson.moduleId]?.week ?? 1 }))}
        googleEnabled={isGoogleAuthConfigured()}
      />
    </div>
  );
}
