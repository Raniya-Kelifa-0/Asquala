
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function TeacherSettingsPage() {
  return (
    <div className="space-y-8">
      <div id="settings-header">
        <h1 className="text-3xl font-bold font-headline">Settings</h1>
        <p className="text-muted-foreground">
          Manage your account and dashboard preferences.
        </p>
      </div>

      <Card id="settings-appearance-card">
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>
            Customize the look and feel of your teacher dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
                <Label htmlFor="theme" className="font-medium">
                Interface Theme
                </Label>
                <ThemeSwitcher />
            </div>
        </CardContent>
      </Card>

       <Card id="settings-notifications-card">
        <CardHeader>
          <CardTitle>Notification Settings</CardTitle>
          <CardDescription>
            Choose how you want to be notified about student activities.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                    <Label htmlFor="submission-notifications" className="font-medium">
                        New Submissions
                    </Label>
                    <p className="text-sm text-muted-foreground">Receive a notification when a student submits an assignment.</p>
                </div>
                <Switch id="submission-notifications" defaultChecked />
            </div>
             <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                    <Label htmlFor="message-notifications" className="font-medium">
                        New Messages
                    </Label>
                    <p className="text-sm text-muted-foreground">Get notified when you receive a new message from a student.</p>
                </div>
                <Switch id="message-notifications" defaultChecked />
            </div>
        </CardContent>
      </Card>

    </div>
  );
}
