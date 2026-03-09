import { SettingsView } from "@/components/settings-view";

export default function SettingsPage() {
  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Settings</h1>
      <SettingsView />
    </div>
  );
}
